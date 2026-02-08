import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Plus, Edit, Trash2, Car, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { carService, CarResponse, CarRequest } from "../api/carService";
import { userService, User } from "../api/userService";

export function VehiclesPage() {
  const [vehicles, setVehicles] = useState<CarResponse[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    modele: "",
    userId: "",
  });

  // Charger les données depuis le backend
  const loadData = async () => {
    try {
      setLoading(true);

      // Charger les voitures
      const carsData = await carService.getAllCars();
      setVehicles(carsData);

      // Charger les utilisateurs (pour le select)
      const usersData = await userService.getAllUsers();
      setUsers(usersData);

      toast.success(`${carsData.length} véhicule(s) chargé(s)`);
    } catch (error) {
      console.error("Erreur chargement données:", error);
      toast.error("Impossible de charger les données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Ajouter un nouveau véhicule
  const handleAddVehicle = async () => {
    try {
      if (!formData.modele.trim()) {
        toast.error("Le modèle est requis");
        return;
      }
      if (!formData.userId) {
        toast.error("Veuillez sélectionner un propriétaire");
        return;
      }

      const newCar: CarRequest = {
        modele: formData.modele,
        userId: formData.userId,
      };

      console.log("🔄 Envoi création véhicule:", newCar);

      const createdVehicle = await carService.createCar(newCar);

      setVehicles([...vehicles, createdVehicle]);
      setDialogOpen(false);
      setFormData({
        modele: "",
        userId: "",
      });

      toast.success(`Véhicule ${createdVehicle.modele} créé avec succès`);
    } catch (error: any) {
      console.error("Erreur création véhicule:", error);

      if (error.response?.data?.message) {
        toast.error(`Erreur backend: ${error.response.data.message}`);
      } else {
        toast.error("Erreur lors de la création du véhicule");
      }
    }
  };

  // Supprimer un véhicule
  const handleDeleteVehicle = async (vehicle: CarResponse) => {
    if (!window.confirm(`Supprimer le véhicule ${vehicle.modele} ?`)) return;

    try {
      await carService.deleteCar(vehicle.id);
      setVehicles(vehicles.filter(v => v.id !== vehicle.id));
      toast.success(`Véhicule ${vehicle.modele} supprimé`);
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error("Impossible de supprimer le véhicule");
    }
  };

  // Formatter le modèle pour l'affichage
  const formatModel = (modele: string) => {
    // Supposons que modele est comme "Toyota-Camry" ou "Toyota Camry"
    return modele.replace('-', ' ');
  };

  // Générer une couleur aléatoire pour l'affichage
  const getRandomColor = (seed: string) => {
    const colors = [
      "bg-blue-500", "bg-red-500", "bg-green-500", "bg-yellow-500",
      "bg-purple-500", "bg-pink-500", "bg-indigo-500", "bg-gray-500"
    ];
    const index = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  };

  // Nom de la couleur basé sur la classe
  const getColorName = (colorClass: string) => {
    const colorMap: Record<string, string> = {
      "bg-blue-500": "Blue",
      "bg-red-500": "Red",
      "bg-green-500": "Green",
      "bg-yellow-500": "Yellow",
      "bg-purple-500": "Purple",
      "bg-pink-500": "Pink",
      "bg-indigo-500": "Indigo",
      "bg-gray-500": "Gray"
    };
    return colorMap[colorClass] || "Unknown";
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Chargement des véhicules...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
            Vehicles
          </h1>
          <p className="text-muted-foreground">
            {vehicles.length} véhicule(s) enregistré(s)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="mr-2 h-4 w-4" /> Rafraîchir
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" /> Add Vehicle
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Vehicle</DialogTitle>
                <DialogDescription>Register a new vehicle in the system</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="owner">Owner *</Label>
                  <Select
                    value={formData.userId}
                    onValueChange={(value: string) => setFormData({ ...formData, userId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select owner" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.length === 0 ? (
                        <SelectItem value="none" disabled>Aucun utilisateur disponible</SelectItem>
                      ) : (
                        users.map(user => (
                          <SelectItem key={user.id} value={user.id!}>
                            {user.fullName} ({user.email})
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {users.length === 0 && (
                    <p className="text-xs text-red-500">Aucun utilisateur trouvé. Créez d'abord un utilisateur.</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="modele">Model/Brand *</Label>
                  <Input
                    id="modele"
                    placeholder="Toyota Camry"
                    value={formData.modele}
                    onChange={(e) => setFormData({ ...formData, modele: e.target.value })}
                    required
                  />
                  <p className="text-xs text-gray-500">Ex: Toyota Camry, Honda Civic, etc.</p>
                </div>
                <Button
                  onClick={handleAddVehicle}
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={!formData.modele.trim() || !formData.userId}
                >
                  Add Vehicle
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          {vehicles.length === 0 ? (
            <div className="text-center py-12">
              <Car className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold">Aucun véhicule enregistré</h3>
              <p className="text-muted-foreground">Commencez par enregistrer votre premier véhicule</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Owner</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Color</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicles.map((vehicle) => {
                  const colorClass = getRandomColor(vehicle.id);
                  const colorName = getColorName(colorClass);

                  return (
                    <TableRow key={vehicle.id}>
                      <TableCell className="font-medium">
                        {vehicle.username || "Unknown"}
                      </TableCell>
                      <TableCell style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        {formatModel(vehicle.modele)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded-full ${colorClass}`} />
                          <span>{colorName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-green-500">Active</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" disabled title="Coming soon">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteVehicle(vehicle)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Informations de débogage (optionnel) */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm font-semibold mb-2">Informations API</h3>
        <div className="text-xs space-y-1">
          <p>• Backend: http://localhost:8085/api/cars</p>
          <p>• Véhicules chargés: {vehicles.length}</p>
          <p>• Utilisateurs disponibles: {users.length}</p>
          <button
            onClick={() => carService.testConnection()}
            className="text-blue-600 hover:underline"
          >
            Tester la connexion
          </button>
        </div>
      </div>
    </div>
  );
}