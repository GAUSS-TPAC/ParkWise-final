import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Plus, Search, Eye, Edit, X, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { reservationService, Reservation } from "../api/reservationService";
import { parkingService, Parking } from "../api/parkingService";
import { userService, User } from "../api/userService";

export function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [availableSpots, setAvailableSpots] = useState<Parking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    userId: "",
    vehicle: "", // This will be the license plate manually entered or selected if we had vehicle linkage
    spotCode: "",
    duration: "1"
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [resData, usersData, spotsData] = await Promise.all([
        reservationService.getAllReservations(),
        userService.getAllUsers(),
        parkingService.getAllParkings()
      ]);

      setReservations(resData);
      setUsers(usersData);
      // Filter only free spots for new reservations
      setAvailableSpots(spotsData.filter(p => p.status === 'FREE'));

    } catch (error) {
      console.error("Erreur chargement données:", error);
      toast.error("Impossible de charger les réservations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateReservation = async () => {
    try {
      if (!formData.userId || !formData.spotCode || !formData.vehicle) {
        toast.error("Veuillez remplir tous les champs");
        return;
      }

      await reservationService.createReservation(
        formData.userId,
        formData.spotCode,
        parseInt(formData.duration),
        formData.vehicle
      );

      toast.success("Réservation créée avec succès");
      setDialogOpen(false);
      loadData(); // Reload data

      // Reset form
      setFormData({
        userId: "",
        vehicle: "",
        spotCode: "",
        duration: "1"
      });

    } catch (error: any) {
      console.error("Erreur création réservation:", error);
      toast.error("Erreur lors de la création de la réservation");
    }
  };

  const getStatusColor = (status: string) => {
    // Adapter selon les statuts retournés par le backend (si enum ou string)
    // Supposons que le backend retourne null ou un statut
    // Pour l'instant, on n'a pas de statut explicite dans Reservation entity sauf si ajouté
    return "bg-blue-500";
  };

  const filteredReservations = reservations.filter(
    (res) =>
      (res.userId && res.userId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (res.parkingCode && res.parkingCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (res.id && res.id.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>Reservations</h1>
          <p className="text-muted-foreground">Manage parking spot reservations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="mr-2 h-4 w-4" /> Rafraîchir
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" /> Create Reservation
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Reservation</DialogTitle>
                <DialogDescription>Book a parking spot for a user</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="user">User</Label>
                  <Select
                    value={formData.userId}
                    onValueChange={(value) => setFormData({ ...formData, userId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select user" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map(user => (
                        <SelectItem key={user.id} value={user.id || user.username}>
                          {user.fullName} ({user.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle">License Plate</Label>
                  <Input
                    placeholder="Ex: AB-123-XY"
                    value={formData.vehicle}
                    onChange={(e) => setFormData({ ...formData, vehicle: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="spot">Parking Spot</Label>
                  <Select
                    value={formData.spotCode}
                    onValueChange={(value) => setFormData({ ...formData, spotCode: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select spot" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSpots.map(spot => (
                        <SelectItem key={spot.code} value={spot.code}>
                          {spot.code} - {spot.type} ({spot.pricePerHour} FCFA/h)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time (Optional)</Label>
                  <Input
                    type="datetime-local"
                    value={formData.startTime || ""}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">Laisser vide pour "Maintenant"</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (Hours)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  />
                </div>
                <Button onClick={handleCreateReservation} className="w-full bg-primary hover:bg-primary/90">
                  Confirm Reservation
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user ID, parking code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead>Parking</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReservations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">Aucune réservation trouvée</TableCell>
                  </TableRow>
                ) : (
                  filteredReservations.map((reservation) => (
                    <TableRow key={reservation.id}>
                      <TableCell className="font-mono text-xs">
                        {reservation.id}
                      </TableCell>
                      <TableCell>{reservation.userId}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{reservation.parkingCode}</Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(reservation.startTime).toLocaleString()}
                      </TableCell>
                      <TableCell>{reservation.durationHours}h</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" disabled>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
