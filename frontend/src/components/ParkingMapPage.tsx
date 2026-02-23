import { useState, useEffect } from "react";
import { parkingService, Parking } from "../api/parkingService";
import { toast } from "sonner";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Car, MapPin, Clock, DollarSign } from "lucide-react";

export function ParkingMapPage() {
  const [selectedSpot, setSelectedSpot] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [spots, setSpots] = useState<Parking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSpots = async () => {
      try {
        const data = await parkingService.getAllParkings();
        setSpots(data);
      } catch (error) {
        toast.error("Erreur chargement carte parking");
      } finally {
        setLoading(false);
      }
    };
    fetchSpots();
  }, []);

  const handleSpotClick = (spot: any) => {
    setSelectedSpot(spot);
    setDialogOpen(true);
  };

  const groupedSpots = spots.reduce((acc: any, spot) => {
    // Extraire la lettre de rangée du code (Ex: P-A01 -> A, ou A01 -> A)
    // On suppose que le code commence par une lettre ou "P-" suivi d'une lettre
    let row = "Unk";
    if (spot.code) {
      // Tentative d'extraction intelligente
      const cleanCode = spot.code.replace("P-", "");
      row = cleanCode.charAt(0);
    }

    if (!acc[row]) acc[row] = [];
    acc[row].push(spot);
    return acc;
  }, {});

  const availableCount = spots.filter((s) => s.status === "FREE").length;
  const occupiedCount = spots.filter((s) => s.status === "OCCUPIED").length;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>Parking Map</h1>
          <p className="text-muted-foreground">Interactive parking lot layout</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Spots</p>
                  <p className="text-2xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                    {spots.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Car className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Available</p>
                  <p className="text-2xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                    {availableCount}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <Car className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Occupied</p>
                  <p className="text-2xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                    {occupiedCount}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Legend */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-green-500 rounded" />
                <span className="text-sm">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-red-500 rounded" />
                <span className="text-sm">Occupied</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-blue-500 rounded" />
                <span className="text-sm">VIP Spot</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-yellow-500 rounded" />
                <span className="text-sm">Handicapped</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parking Map */}
        <Card className="bg-gray-100">
          <CardContent className="p-8">
            <div className="space-y-12">
              {Object.entries(groupedSpots).map(([row, rowSpots]: [string, any]) => (
                <div key={row}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-secondary text-white rounded-lg flex items-center justify-center">
                      <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                        {row}
                      </span>
                    </div>
                    <div className="h-1 flex-1 bg-gray-300" />
                  </div>

                  <div className="grid grid-cols-5 gap-6">
                    {rowSpots.map((spot: any) => {
                      const isAvailable = spot.status === "FREE";
                      const isVIP = spot.type === "VIP";
                      const isHandicapped = spot.type === "HANDICAPPED";

                      let bgColor = isAvailable ? "bg-green-500" : "bg-red-500";
                      if (isVIP) bgColor = isAvailable ? "bg-blue-500" : "bg-blue-700";
                      if (isHandicapped) bgColor = isAvailable ? "bg-yellow-500" : "bg-yellow-700";

                      return (
                        <div
                          key={spot.code}
                          onClick={() => handleSpotClick(spot)}
                          className={`${bgColor} p-6 rounded-lg cursor-pointer hover:shadow-xl hover:scale-105 transition-all`}
                        >
                          <div className="text-center text-white">
                            <Car className="h-12 w-12 mx-auto mb-2" />
                            <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                              {spot.code}
                            </p>
                            <p className="text-sm opacity-90">{spot.type}</p>
                            <p className="text-sm opacity-90">{spot.pricePerHour} FCFA/h</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Spot Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              Spot {selectedSpot?.code}
            </DialogTitle>
            <DialogDescription>Parking spot details</DialogDescription>
          </DialogHeader>

          {selectedSpot && (
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge
                  className={
                    selectedSpot.status === "available" ? "bg-green-500" : "bg-red-500"
                  }
                >
                  {selectedSpot.status}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Type</span>
                <span>{selectedSpot.type}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Hourly Rate</span>
                <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                  {selectedSpot.pricePerHour} FCFA/h
                </span>
              </div>

              {selectedSpot.status === "FREE" && (
                <Button className="w-full bg-primary hover:bg-primary/90 mt-4">
                  Reserve This Spot
                </Button>
              )}

              {selectedSpot.status !== "FREE" && (
                <div className="bg-muted p-4 rounded-lg mt-4">
                  <p className="text-sm text-center text-muted-foreground">
                    This spot is currently {selectedSpot.status.toLowerCase()}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
