import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Plus, Search, Eye, Edit, X } from "lucide-react";

export function ReservationsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const reservations = [
    {
      id: "RES-001",
      user: "John Doe",
      vehicle: "ABC-1234",
      spot: "A-02",
      startTime: "2025-11-17 08:00",
      endTime: "2025-11-17 17:00",
      duration: "9 hours",
      status: "active",
    },
    {
      id: "RES-002",
      user: "Sarah Smith",
      vehicle: "XYZ-5678",
      spot: "A-04",
      startTime: "2025-11-17 09:00",
      endTime: "2025-11-17 18:00",
      duration: "9 hours",
      status: "active",
    },
    {
      id: "RES-003",
      user: "Mike Johnson",
      vehicle: "DEF-9012",
      spot: "B-01",
      startTime: "2025-11-16 10:00",
      endTime: "2025-11-16 15:00",
      duration: "5 hours",
      status: "completed",
    },
    {
      id: "RES-004",
      user: "Emily Davis",
      vehicle: "GHI-3456",
      spot: "B-03",
      startTime: "2025-11-17 07:00",
      endTime: "2025-11-17 19:00",
      duration: "12 hours",
      status: "active",
    },
    {
      id: "RES-005",
      user: "Robert Brown",
      vehicle: "JKL-7890",
      spot: "C-01",
      startTime: "2025-11-15 12:00",
      endTime: "2025-11-15 14:00",
      duration: "2 hours",
      status: "cancelled",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "completed":
        return "bg-blue-500";
      case "cancelled":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  const filteredReservations = reservations.filter(
    (res) =>
      res.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>Reservations</h1>
          <p className="text-muted-foreground">Manage parking spot reservations</p>
        </div>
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
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="john">John Doe</SelectItem>
                    <SelectItem value="sarah">Sarah Smith</SelectItem>
                    <SelectItem value="mike">Mike Johnson</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="vehicle">Vehicle</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="abc1234">ABC-1234</SelectItem>
                    <SelectItem value="xyz5678">XYZ-5678</SelectItem>
                    <SelectItem value="def9012">DEF-9012</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="spot">Parking Spot</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select spot" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a01">A-01 (Available)</SelectItem>
                    <SelectItem value="a03">A-03 (Available)</SelectItem>
                    <SelectItem value="b02">B-02 (Available)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input type="datetime-local" id="startTime" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input type="datetime-local" id="endTime" />
                </div>
              </div>
              <Button className="w-full bg-primary hover:bg-primary/90">
                Confirm Reservation
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user, date, or vehicle plate..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reservation ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Spot</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReservations.map((reservation) => (
                <TableRow key={reservation.id}>
                  <TableCell style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                    {reservation.id}
                  </TableCell>
                  <TableCell>{reservation.user}</TableCell>
                  <TableCell>{reservation.vehicle}</TableCell>
                  <TableCell>{reservation.spot}</TableCell>
                  <TableCell>{reservation.startTime}</TableCell>
                  <TableCell>{reservation.duration}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(reservation.status)}>
                      {reservation.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      {reservation.status === "active" && (
                        <Button size="sm" variant="outline">
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
