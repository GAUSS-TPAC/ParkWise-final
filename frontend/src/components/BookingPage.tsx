import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { Check, Car, Clock, CreditCard, MapPin, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { parkingService, Parking } from "../api/parkingService";
import { reservationService } from "../api/reservationService";
import { authService } from "../api/authService";

export function BookingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [availableSpots, setAvailableSpots] = useState<Parking[]>([]);
  const [selectedSpotPrice, setSelectedSpotPrice] = useState<number>(0);

  const [bookingData, setBookingData] = useState({
    spot: "",
    date: "",
    startTime: "",
    duration: "1",
    vehicle: "",
    plateNumber: "",
    paymentMethod: "",
  });

  useEffect(() => {
    const fetchSpots = async () => {
      try {
        const spots = await parkingService.getAllParkings();
        // Filtrer les parkings LIBRES
        const freeSpots = spots.filter(spot => spot.status === 'FREE');
        setAvailableSpots(freeSpots);
      } catch (error) {
        toast.error("Erreur lors du chargement des places de parking");
      } finally {
        setLoading(false);
      }
    };

    fetchSpots();
  }, []);

  const handleSpotSelect = (spot: Parking) => {
    setBookingData({ ...bookingData, spot: spot.code });
    setSelectedSpotPrice(spot.pricePerHour);
  };

  const calculateTotal = () => {
    const durationBtn = parseInt(bookingData.duration || "0");
    return (durationBtn * selectedSpotPrice).toFixed(0);
  };

  const handleConfirmReservation = async () => {
    try {
      const user = authService.getCurrentUser();

      if (!user) {
        toast.error("Veuillez vous connecter pour réserver");
        navigate('/login');
        return;
      }

      // Assurer que l'utilisateur a un ID (ajustez selon votre structure d'objet user)
      const userId = user.id || user.username; // Fallback temporaire

      // Construct ISO start time
      let isoStartTime: string | undefined = undefined;
      if (bookingData.date && bookingData.startTime) {
        try {
          const dateTime = new Date(`${bookingData.date}T${bookingData.startTime}`);
          isoStartTime = dateTime.toISOString();
        } catch (e) {
          console.error("Invalid date/time", e);
        }
      }

      await reservationService.createReservation(
        userId,
        bookingData.spot,
        parseInt(bookingData.duration),
        bookingData.plateNumber,
        isoStartTime
      );

      toast.success("Réservation confirmée avec succès !");
      navigate('/dashboard'); // Ou vers /reservations si accessible
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la réservation. Veuillez réessayer.");
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4, 5].map((s, index) => (
        <div key={s} className="flex items-center">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= s ? "bg-primary text-white" : "bg-gray-200 text-gray-500"
              }`}
          >
            {step > s ? <Check className="h-5 w-5" /> : s}
          </div>
          {index < 4 && (
            <div
              className={`w-16 h-1 ${step > s ? "bg-primary" : "bg-gray-200"}`}
            />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
            Book a Parking Spot
          </h1>
          <p className="text-muted-foreground">
            Reserve your parking space in a few simple steps
          </p>
        </div>

        {renderStepIndicator()}

        <Card>
          <CardHeader>
            <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
              {step === 1 && "Choose Your Spot"}
              {step === 2 && "Select Date & Time"}
              {step === 3 && "Vehicle Details"}
              {step === 4 && "Payment Method"}
              {step === 5 && "Confirm Reservation"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Select an available parking spot"}
              {step === 2 && "Choose when you need the parking spot"}
              {step === 3 && "Enter your vehicle information"}
              {step === 4 && "Choose how you want to pay"}
              {step === 5 && "Review and confirm your booking"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  {loading ? (
                    <p>Chargement des places...</p>
                  ) : availableSpots.length === 0 ? (
                    <p>Aucune place disponible pour le moment.</p>
                  ) : (
                    availableSpots.map((spot) => (
                      <div
                        key={spot.code}
                        onClick={() => handleSpotSelect(spot)}
                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${bookingData.spot === spot.code
                          ? "border-primary bg-primary/5"
                          : "border-gray-200 hover:border-primary/50"
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                              <MapPin className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                              <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                                Spot {spot.code}
                              </p>
                              <p className="text-sm text-muted-foreground">{spot.type || 'Standard'} - {spot.zone || 'General'}</p>
                            </div>
                          </div>
                          <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                            {spot.pricePerHour} FCFA/h
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={bookingData.date}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBookingData({ ...bookingData, date: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={bookingData.startTime}
                      onChange={(e) =>
                        setBookingData({ ...bookingData, startTime: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (hours)</Label>
                    <Select
                      value={bookingData.duration}
                      onValueChange={(value: string) =>
                        setBookingData({ ...bookingData, duration: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 hour</SelectItem>
                        <SelectItem value="2">2 hours</SelectItem>
                        <SelectItem value="3">3 hours</SelectItem>
                        <SelectItem value="4">4 hours</SelectItem>
                        <SelectItem value="8">8 hours</SelectItem>
                        <SelectItem value="24">24 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle">Vehicle Type</Label>
                  <Select
                    value={bookingData.vehicle}
                    onValueChange={(value: string) => setBookingData({ ...bookingData, vehicle: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select vehicle type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="car">Car</SelectItem>
                      <SelectItem value="suv">SUV</SelectItem>
                      <SelectItem value="truck">Truck</SelectItem>
                      <SelectItem value="motorcycle">Motorcycle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="plateNumber">License Plate Number</Label>
                  <Input
                    id="plateNumber"
                    placeholder="ABC-1234"
                    value={bookingData.plateNumber}
                    onChange={(e) =>
                      setBookingData({ ...bookingData, plateNumber: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div
                  onClick={() => setBookingData({ ...bookingData, paymentMethod: "card" })}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${bookingData.paymentMethod === "card"
                    ? "border-primary bg-primary/5"
                    : "border-gray-200 hover:border-primary/50"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-6 w-6 text-primary" />
                    <div>
                      <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        Credit/Debit Card
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Pay securely with your card
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setBookingData({ ...bookingData, paymentMethod: "cash" })}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${bookingData.paymentMethod === "cash"
                    ? "border-primary bg-primary/5"
                    : "border-gray-200 hover:border-primary/50"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-6 w-6 text-primary" />
                    <div>
                      <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        Cash
                      </p>
                      <p className="text-sm text-muted-foreground">Pay at the location</p>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setBookingData({ ...bookingData, paymentMethod: "mobile" })}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${bookingData.paymentMethod === "mobile"
                    ? "border-primary bg-primary/5"
                    : "border-gray-200 hover:border-primary/50"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-6 w-6 text-primary" />
                    <div>
                      <p style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        Mobile Money
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Pay with mobile payment
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                <div className="bg-muted p-6 rounded-lg space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Parking Spot</span>
                    <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      {bookingData.spot}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date & Time</span>
                    <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      {bookingData.date} at {bookingData.startTime}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration</span>
                    <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      {bookingData.duration} hours
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vehicle</span>
                    <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      {bookingData.plateNumber}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method</span>
                    <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      {bookingData.paymentMethod}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      Total Amount
                    </span>
                    <span
                      className="text-2xl text-primary"
                      style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}
                    >
                      {calculateTotal()} FCFA
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-4">
              {step > 1 && (
                <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                  Back
                </Button>
              )}
              {step < 5 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  Continue
                </Button>
              ) : (
                <Button
                  onClick={handleConfirmReservation}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  Confirm Reservation
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
