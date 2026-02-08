import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Search, UserCog, Ban, Trash2, RefreshCw, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { userService, User } from "../api/userService";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    email: "",
    phone: "",
    role: "user",
    password: "",
  });

  // Charger les utilisateurs depuis le backend
  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getAllUsers();
      setUsers(data);
      setFilteredUsers(data);
      toast.success(`${data.length} utilisateur(s) chargé(s)`);
    } catch (error) {
      console.error("Erreur chargement utilisateurs:", error);
      toast.error("Impossible de charger les utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Filtrer les utilisateurs
  useEffect(() => {
    let filtered = users;

    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter((user) =>
        (user.fullName?.toLowerCase() || user.username?.toLowerCase()).includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtre par rôle
    if (roleFilter !== "all") {
      filtered = filtered.filter((user) => user.role === roleFilter);
    }

    setFilteredUsers(filtered);
  }, [searchTerm, roleFilter, users]);

  // Générer un username à partir de l'email
  const generateUsername = (email: string) => {
    return email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '_');
  };

  // Ajouter un nouvel utilisateur
  const handleAddUser = async () => {
    try {
      if (!formData.email.trim() || !formData.password.trim()) {
        toast.error("Email et mot de passe sont obligatoires");
        return;
      }

      // Si username vide, le générer depuis l'email
      const username = formData.username.trim() || generateUsername(formData.email);

      const newUser: Omit<User, 'id'> = {
        username: username,
        fullName: formData.fullName || formData.username || username,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        password: formData.password,
        status: "active",
      };

      console.log("🔄 Envoi création utilisateur:", newUser);

      const createdUser = await userService.createUser(newUser);

      setUsers([...users, createdUser]);
      setDialogOpen(false);
      setFormData({
        username: "",
        fullName: "",
        email: "",
        phone: "",
        role: "user",
        password: "",
      });

      toast.success(`Utilisateur ${createdUser.fullName || createdUser.username} créé avec succès`);
    } catch (error: any) {
      console.error("Erreur création utilisateur:", error);

      if (error.response?.data?.message) {
        toast.error(`Erreur backend: ${error.response.data.message}`);
      } else {
        toast.error("Erreur lors de la création de l'utilisateur");
      }
    }
  };

  // Changer le rôle d'un utilisateur
  const handleChangeRole = async (user: User) => {
    const newRole = user.role === "admin" ? "user" : "admin";
    const userName = user.fullName || user.username || "Cet utilisateur";

    if (!window.confirm(`Changer le rôle de ${userName} en ${newRole} ?`)) return;

    try {
      const updatedUser = await userService.changeUserRole(user.id!, newRole);
      setUsers(users.map(u => u.id === user.id ? updatedUser : u));
      toast.success(`Rôle de ${userName} changé en ${newRole}`);
    } catch (error) {
      console.error("Erreur changement rôle:", error);
      toast.error("Impossible de changer le rôle");
    }
  };

  // Bloquer/Débloquer un utilisateur
  const handleToggleStatus = async (user: User) => {
    const action = user.status === "active" ? "bloquer" : "débloquer";
    const userName = user.fullName || user.username || "Cet utilisateur";

    if (!window.confirm(`${action} l'utilisateur ${userName} ?`)) return;

    try {
      const updatedUser = await userService.toggleUserStatus(user.id!);
      setUsers(users.map(u => u.id === user.id ? updatedUser : u));
      toast.success(`Utilisateur ${userName} ${action === "bloquer" ? "bloqué" : "débloqué"}`);
    } catch (error) {
      console.error("Erreur changement statut:", error);
      toast.error("Impossible de changer le statut");
    }
  };

  // Supprimer un utilisateur
  const handleDeleteUser = async (user: User) => {
    const userName = user.fullName || user.username || "Cet utilisateur";
    if (!window.confirm(`Supprimer l'utilisateur ${userName} ?`)) return;

    try {
      await userService.deleteUser(user.id!);
      setUsers(users.filter(u => u.id !== user.id));
      toast.success(`Utilisateur ${userName} supprimé`);
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error("Impossible de supprimer l'utilisateur");
    }
  };

  // Couleur du badge selon le rôle
  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-primary";
      case "guard":
        return "bg-blue-500";
      case "user":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  // Initiales pour l'avatar
  const getInitials = (user: User) => {
    if (user.fullName) {
      return user.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();
    }
    if (user.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  // Nom d'affichage
  const getDisplayName = (user: User) => {
    return user.fullName || user.username || user.email || "Utilisateur inconnu";
  };

  // Formater la date
  const formatDate = (date?: string) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Chargement des utilisateurs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
            Users
          </h1>
          <p className="text-muted-foreground">
            {filteredUsers.length} utilisateur(s) • {users.filter(u => u.status === "active").length} actif(s)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadUsers}>
            <RefreshCw className="mr-2 h-4 w-4" /> Rafraîchir
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                <UserPlus className="mr-2 h-4 w-4" /> Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username *</Label>
                  <Input
                    id="username"
                    placeholder="johndoe"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  />
                  <p className="text-xs text-gray-500">Si vide, généré automatiquement depuis l'email</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="John Doe"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value: string) => setFormData({ ...formData, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="guard">Guard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </div>
                <Button
                  onClick={handleAddUser}
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={!formData.email.trim() || !formData.password.trim()}
                >
                  Create User
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="guard">Guard</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Avatar className="h-16 w-16 mx-auto mb-4">
                <AvatarFallback className="bg-gray-200 text-gray-500">
                  <UserCog className="h-8 w-8" />
                </AvatarFallback>
              </Avatar>
              <h3 className="text-lg font-semibold">Aucun utilisateur trouvé</h3>
              <p className="text-muted-foreground">
                {searchTerm || roleFilter !== "all"
                  ? "Ajustez vos critères de recherche"
                  : "Commencez par créer un utilisateur"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className={getRoleColor(user.role)}>
                            {getInitials(user)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <span className="font-semibold" style={{ fontFamily: "Poppins, sans-serif" }}>
                            {getDisplayName(user)}
                          </span>
                          {user.username && (
                            <p className="text-xs text-muted-foreground">@{user.username}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {formatDate(user.registered)}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.phone || "-"}</TableCell>
                    <TableCell>
                      <Badge className={getRoleColor(user.role)}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={user.status === "active" ? "bg-green-500" : "bg-red-500"}
                      >
                        {user.status || "active"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          title="Promote/Change Role"
                          onClick={() => handleChangeRole(user)}
                        >
                          <UserCog className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          title="Block/Unblock"
                          onClick={() => handleToggleStatus(user)}
                        >
                          <Ban className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          title="Remove"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteUser(user)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Informations de débogage (optionnel) */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm font-semibold mb-2">Informations API</h3>
        <div className="text-xs space-y-1">
          <p>• Backend: http://localhost:8085/api/users</p>
          <p>• Utilisateurs chargés: {users.length}</p>
          <p>• Utilisateurs filtrés: {filteredUsers.length}</p>
          <button
            onClick={async () => {
              console.log('🧪 Test manuel...');
              try {
                // Test création manuel
                const testUser = {
                  username: "test_" + Date.now().toString().slice(-4),
                  fullName: "Test User",
                  email: "test_" + Date.now().toString().slice(-4) + "@example.com",
                  phone: "+1234567890",
                  password: "test123",
                  role: "user",
                  status: "active"
                };
                console.log('Test avec:', testUser);

                const res = await fetch('http://localhost:8085/api/users', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(testUser)
                });
                console.log('Status:', res.status);
                if (res.ok) {
                  const data = await res.json();
                  console.log('✅ Test réussi:', data);
                  toast.success('Test API réussi!');
                  loadUsers(); // Recharger la liste
                } else {
                  const error = await res.text();
                  console.error('❌ Erreur:', error);
                  toast.error('Test API échoué');
                }
              } catch (error) {
                console.error('Exception test:', error);
              }
            }}
            className="text-blue-600 hover:underline"
          >
            Tester création manuelle
          </button>
        </div>
      </div>
    </div>
  );
}