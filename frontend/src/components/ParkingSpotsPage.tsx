import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Plus, Edit, Ban, Car, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { parkingService, Parking, ParkingRequest, ParkingStatus, ParkingType } from "../api/parkingService";

export function ParkingSpotsPage() {
  const [spots, setSpots] = useState<Parking[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    type: "REGULAR" as ParkingType,
    status: "FREE" as ParkingStatus,
    zone: "",
    pricePerHour: "5",
  });

  // Charger les parkings depuis le backend
  const loadParkings = async () => {
    try {
      setLoading(true);
      const data = await parkingService.getAllParkings();
      setSpots(data);
      toast.success(`${data.length} parking(s) chargé(s)`);
    } catch (error) {
      console.error("Erreur chargement parkings:", error);
      toast.error("Impossible de charger les parkings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParkings();
  }, []);

  // Ajouter un nouveau parking
  const handleAddSpot = async () => {
    try {
      if (!formData.code.trim()) {
        toast.error("Le code du parking est requis");
        return;
      }

      const newParking: ParkingRequest = {
        code: formData.code.toUpperCase(),
        type: formData.type,
        status: formData.status,
        zone: formData.zone || `Zone ${formData.code.charAt(0)}`,
        pricePerHour: parseFloat(formData.pricePerHour) || 5.0,
      };

      console.log("🔄 Envoi au backend:", newParking);

      const createdSpot = await parkingService.createParking(newParking);

      setSpots([...spots, createdSpot]);
      setDialogOpen(false);
      setFormData({
        code: "",
        type: "REGULAR",
        status: "FREE",
        zone: "",
        pricePerHour: "5"
      });

      toast.success(`Parking ${createdSpot.code} créé avec succès`);
    } catch (error: any) {
      console.error("Erreur création parking:", error);

      // Affiche le message d'erreur du backend
      if (error.response?.data?.message) {
        toast.error(`Erreur backend: ${error.response.data.message}`);
      } else {
        toast.error("Erreur lors de la création du parking");
      }
    }
  };

  // Changer le statut d'un parking
  const handleToggleStatus = async (spot: Parking) => {
    try {
      const newStatus: ParkingStatus = spot.status === 'FREE' ? 'OCCUPIED' : 'FREE';
      const updatedSpot = await parkingService.updateParkingStatus(spot.code, newStatus);

      setSpots(spots.map(s => s.code === spot.code ? updatedSpot : s));
      toast.success(`Statut de ${spot.code} changé à ${newStatus}`);
    } catch (error) {
      console.error("Erreur changement statut:", error);
      toast.error("Impossible de changer le statut");
    }
  };

  // Supprimer un parking
  const handleDeleteSpot = async (spot: Parking) => {
    if (!window.confirm(`Supprimer le parking ${spot.code} ?`)) return;

    try {
      await parkingService.deleteParking(spot.code);
      setSpots(spots.filter(s => s.code !== spot.code));
      toast.success(`Parking ${spot.code} supprimé`);
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error("Impossible de supprimer le parking");
    }
  };

  // Convertir le type pour l'affichage
  const getTypeLabel = (type?: ParkingType) => {
    switch(type) {
      case 'REGULAR': return 'Regular';
      case 'VIP': return 'VIP';
      case 'HANDICAPPED': return 'Handicapped';
      default: return 'Regular';
    }
  };

  // Convertir le statut pour l'affichage
  const getStatusLabel = (status: ParkingStatus) => {
    switch(status) {
      case 'FREE': return 'Available';
      case 'OCCUPIED': return 'Occupied';
      case 'RESERVED': return 'Reserved';
      case 'MAINTENANCE': return 'Maintenance';
      default: return status.toLowerCase();
    }
  };

  // Formater le prix
  const formatPrice = (price?: number) => {
    return price ? `$${price}/hr` : "$5/hr";
  };

  // Couleur selon le statut
  const getStatusColor = (status: ParkingStatus) => {
    switch(status) {
      case 'FREE': return { border: "border-green-500", bg: "bg-green-100", text: "text-green-600" };
      case 'OCCUPIED': return { border: "border-red-500", bg: "bg-red-100", text: "text-red-600" };
      case 'RESERVED': return { border: "border-blue-500", bg: "bg-blue-100", text: "text-blue-600" };
      case 'MAINTENANCE': return { border: "border-yellow-500", bg: "bg-yellow-100", text: "text-yellow-600" };
      default: return { border: "border-gray-500", bg: "bg-gray-100", text: "text-gray-600" };
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Chargement des parkings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
            Parking Spots
          </h1>
          <p className="text-muted-foreground">
            {spots.length} spot(s) • {spots.filter(s => s.status === 'FREE').length} disponible(s)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadParkings}>
            <RefreshCw className="mr-2 h-4 w-4" /> Rafraîchir
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" /> Add New Spot
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Parking Spot</DialogTitle>
                <DialogDescription>Create a new parking spot in your lot</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Spot Code/Number *</Label>
                  <Input
                    id="code"
                    placeholder="P-A01"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    required
                  />
                  <p className="text-xs text-gray-500">Ex: P-A01, P-B12, etc.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zone">Zone/Location</Label>
                  <Input
                    id="zone"
                    placeholder="Zone A, Level 1"
                    value={formData.zone}
                    onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Spot Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: ParkingType) => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="REGULAR">Regular</SelectItem>
                      <SelectItem value="VIP">VIP</SelectItem>
                      <SelectItem value="HANDICAPPED">Handicapped</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Initial Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: ParkingStatus) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FREE">Available</SelectItem>
                      <SelectItem value="OCCUPIED">Occupied</SelectItem>
                      <SelectItem value="RESERVED">Reserved</SelectItem>
                      <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pricePerHour">Price per Hour ($)</Label>
                  <Input
                    id="pricePerHour"
                    type="number"
                    placeholder="5"
                    value={formData.pricePerHour}
                    onChange={(e) => setFormData({ ...formData, pricePerHour: e.target.value })}
                    min="0"
                    step="0.5"
                  />
                </div>
                <Button onClick={handleAddSpot} className="w-full bg-primary hover:bg-primary/90">
                  Create Spot
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="grid" className="w-full">
        <TabsList>
          <TabsTrigger value="grid">Grid View</TabsTrigger>
          <TabsTrigger value="table">Table View</TabsTrigger>
          <TabsTrigger value="map">Map View</TabsTrigger>
        </TabsList>

        <TabsContent value="grid" className="mt-6">
          {spots.length === 0 ? (
            <div className="text-center py-12 border rounded-lg">
              <Car className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold">Aucun parking</h3>
              <p className="text-muted-foreground">Commencez par créer votre premier parking</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {spots.map((spot) => {
                const colors = getStatusColor(spot.status);
                return (
                  <Card
                    key={spot.code}
                    className={`cursor-pointer transition-all hover:shadow-lg ${colors.border} border-2`}
                  >
                    <CardContent className="p-4">
                      <div className="flex flex-col items-center text-center space-y-2">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colors.bg}`}>
                          <Car className={`h-6 w-6 ${colors.text}`} />
                        </div>
                        <div>
                          <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                            {spot.code}
                          </p>
                          <p className="text-xs text-muted-foreground">{getTypeLabel(spot.type)}</p>
                          {spot.zone && (
                            <p className="text-xs text-muted-foreground">{spot.zone}</p>
                          )}
                        </div>
                        <Badge className={`${spot.status === 'FREE' ? 'bg-green-500' : spot.status === 'OCCUPIED' ? 'bg-red-500' : spot.status === 'RESERVED' ? 'bg-blue-500' : 'bg-yellow-500'}`}>
                          {getStatusLabel(spot.status)}
                        </Badge>
                        <p className="text-xs">{formatPrice(spot.pricePerHour)}</p>
                        <div className="flex gap-1 w-full">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() => handleToggleStatus(spot)}
                          >
                            {spot.status === 'FREE' ? 'Occuper' : 'Libérer'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteSpot(spot)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="table" className="mt-6">
          <Card>
            <CardContent className="p-6">
              {spots.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Aucun parking à afficher</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Zone</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {spots.map((spot) => (
                      <TableRow key={spot.code}>
                        <TableCell style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                          {spot.code}
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            spot.status === 'FREE' ? 'bg-green-500' :
                            spot.status === 'OCCUPIED' ? 'bg-red-500' :
                            spot.status === 'RESERVED' ? 'bg-blue-500' : 'bg-yellow-500'
                          }>
                            {getStatusLabel(spot.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>{getTypeLabel(spot.type)}</TableCell>
                        <TableCell>{spot.zone || "-"}</TableCell>
                        <TableCell>{formatPrice(spot.pricePerHour)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleToggleStatus(spot)}
                            >
                              {spot.status === 'FREE' ? 'Occuper' : 'Libérer'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteSpot(spot)}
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
        </TabsContent>

        <TabsContent value="map" className="mt-6">
          <Card>
            <CardContent className="p-6">
              {spots.length === 0 ? (
                <div className="text-center py-12">
                  <Car className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-muted-foreground">Aucun parking à afficher sur la carte</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Regroupe par première lettre du code */}
                  {Array.from(new Set(spots.map(s => s.code?.charAt(0) || 'A'))).map((rowLetter) => (
                    <div key={rowLetter}>
                      <h3 className="mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        Row {rowLetter}
                      </h3>
                      <div className="grid grid-cols-5 gap-4">
                        {spots
                          .filter(spot => spot.code?.startsWith(rowLetter))
                          .map((spot) => {
                            const colors = getStatusColor(spot.status);
                            return (
                              <div
                                key={spot.code}
                                className={`p-4 rounded-lg border-2 cursor-pointer hover:shadow-lg transition-all ${colors.bg} ${colors.border}`}
                                onClick={() => handleToggleStatus(spot)}
                              >
                                <div className="text-center">
                                  <Car className={`h-8 w-8 mx-auto mb-2 ${colors.text}`} />
                                  <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                                    {spot.code}
                                  </p>
                                  <p className="text-xs text-muted-foreground">{getTypeLabel(spot.type)}</p>
                                  <p className="text-xs mt-1">{formatPrice(spot.pricePerHour)}</p>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}