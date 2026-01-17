import { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Car, MapPin, Clock, DollarSign } from "lucide-react";

export function ParkingMapPage() {
  const [selectedSpot, setSelectedSpot] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const spots = [
    { id: "A-01", status: "available", type: "Regular", price: "$5/hr", row: "A", position: 1 },
    { id: "A-02", status: "occupied", type: "Regular", price: "$5/hr", row: "A", position: 2 },
    { id: "A-03", status: "available", type: "VIP", price: "$10/hr", row: "A", position: 3 },
    { id: "A-04", status: "occupied", type: "Regular", price: "$5/hr", row: "A", position: 4 },
    { id: "A-05", status: "available", type: "Handicapped", price: "$3/hr", row: "A", position: 5 },
    { id: "B-01", status: "occupied", type: "VIP", price: "$10/hr", row: "B", position: 1 },
    { id: "B-02", status: "available", type: "Regular", price: "$5/hr", row: "B", position: 2 },
    { id: "B-03", status: "occupied", type: "Regular", price: "$5/hr", row: "B", position: 3 },
    { id: "B-04", status: "available", type: "Regular", price: "$5/hr", row: "B", position: 4 },
    { id: "B-05", status: "available", type: "VIP", price: "$10/hr", row: "B", position: 5 },
    { id: "C-01", status: "occupied", type: "Regular", price: "$5/hr", row: "C", position: 1 },
    { id: "C-02", status: "available", type: "Handicapped", price: "$3/hr", row: "C", position: 2 },
    { id: "C-03", status: "available", type: "Regular", price: "$5/hr", row: "C", position: 3 },
    { id: "C-04", status: "occupied", type: "Regular", price: "$5/hr", row: "C", position: 4 },
    { id: "C-05", status: "available", type: "VIP", price: "$10/hr", row: "C", position: 5 },
  ];

  const handleSpotClick = (spot: any) => {
    setSelectedSpot(spot);
    setDialogOpen(true);
  };

  const groupedSpots = spots.reduce((acc: any, spot) => {
    if (!acc[spot.row]) acc[spot.row] = [];
    acc[spot.row].push(spot);
    return acc;
  }, {});

  const availableCount = spots.filter((s) => s.status === "available").length;
  const occupiedCount = spots.filter((s) => s.status === "occupied").length;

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
                      const isAvailable = spot.status === "available";
                      const isVIP = spot.type === "VIP";
                      const isHandicapped = spot.type === "Handicapped";

                      let bgColor = isAvailable ? "bg-green-500" : "bg-red-500";
                      if (isVIP) bgColor = isAvailable ? "bg-blue-500" : "bg-blue-700";
                      if (isHandicapped) bgColor = isAvailable ? "bg-yellow-500" : "bg-yellow-700";

                      return (
                        <div
                          key={spot.id}
                          onClick={() => handleSpotClick(spot)}
                          className={`${bgColor} p-6 rounded-lg cursor-pointer hover:shadow-xl hover:scale-105 transition-all`}
                        >
                          <div className="text-center text-white">
                            <Car className="h-12 w-12 mx-auto mb-2" />
                            <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                              {spot.id}
                            </p>
                            <p className="text-sm opacity-90">{spot.type}</p>
                            <p className="text-sm opacity-90">{spot.price}</p>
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
              Spot {selectedSpot?.id}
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
                  {selectedSpot.price}
                </span>
              </div>

              {selectedSpot.status === "available" && (
                <Button className="w-full bg-primary hover:bg-primary/90 mt-4">
                  Reserve This Spot
                </Button>
              )}

              {selectedSpot.status === "occupied" && (
                <div className="bg-muted p-4 rounded-lg mt-4">
                  <p className="text-sm text-center text-muted-foreground">
                    This spot is currently occupied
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
