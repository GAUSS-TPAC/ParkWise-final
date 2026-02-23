import { useState, useEffect } from "react";
import { Calendar, MapPin, Car, Clock, Plus, Trash2, Eye } from "lucide-react";
import { reservationService } from "../api/reservationService";
import { parkingService } from "../api/parkingService";
import { carService } from "../api/carService";
import { authService } from "../api/authService";
import { toast } from "sonner";

export const ClientReservationsPage = () => {
    const [reservations, setReservations] = useState<any[]>([]);
    const [parkingSpots, setParkingSpots] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<any>(null);

    const user = authService.getCurrentUser();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [allReservations, spots, userVehicles] = await Promise.all([
                reservationService.getAllReservations(),
                parkingService.getAllParkingSpots(),
                carService.getAllCars(),
            ]);

            // Filtrer les réservations de l'utilisateur
            const userReservations = allReservations.filter(
                (r: any) => r.user?.email === user?.email
            );

            setReservations(userReservations);
            setParkingSpots(spots.filter((s: any) => s.status === "AVAILABLE"));
            setVehicles(userVehicles.filter((v: any) => v.user?.email === user?.email));
        } catch (error) {
            console.error("Erreur chargement données:", error);
            toast.error("Erreur lors du chargement des données");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateReservation = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        try {
            const reservationData = {
                userId: user?.id,
                parkingSpotId: parseInt(formData.get("parkingSpotId") as string),
                vehicleId: parseInt(formData.get("vehicleId") as string),
                startTime: formData.get("startTime") as string,
                duration: parseInt(formData.get("duration") as string),
            };

            await reservationService.createReservation(reservationData);
            toast.success("Réservation créée avec succès !");
            setShowCreateModal(false);
            loadData();
        } catch (error: any) {
            console.error("Erreur création réservation:", error);
            toast.error(error.response?.data || "Erreur lors de la création de la réservation");
        }
    };

    const handleCancelReservation = async (id: number) => {
        if (!confirm("Êtes-vous sûr de vouloir annuler cette réservation ?")) return;

        try {
            await reservationService.deleteReservation(id);
            toast.success("Réservation annulée avec succès !");
            loadData();
        } catch (error) {
            console.error("Erreur annulation réservation:", error);
            toast.error("Erreur lors de l'annulation de la réservation");
        }
    };

    const getStatusColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case "ACTIVE":
            case "CONFIRMED":
                return "bg-green-500/10 text-green-500 border-green-500/20";
            case "PENDING":
                return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
            case "COMPLETED":
                return "bg-blue-500/10 text-blue-500 border-blue-500/20";
            case "CANCELLED":
                return "bg-red-500/10 text-red-500 border-red-500/20";
            default:
                return "bg-gray-500/10 text-gray-500 border-gray-500/20";
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Mes Réservations</h1>
                    <p className="text-muted-foreground mt-2">
                        Gérez vos réservations de stationnement
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-md"
                >
                    <Plus className="w-5 h-5" />
                    Nouvelle Réservation
                </button>
            </div>

            {/* Reservations List */}
            <div className="bg-card border border-border rounded-xl shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-muted/50 border-b border-border">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Place
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Véhicule
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Date & Heure
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Durée
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Statut
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {reservations.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">Aucune réservation</p>
                                    </td>
                                </tr>
                            ) : (
                                reservations.map((reservation) => (
                                    <tr
                                        key={reservation.id}
                                        className="hover:bg-muted/30 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <MapPin className="w-5 h-5 text-primary" />
                                                </div>
                                                <span className="font-medium text-foreground">
                                                    Place {reservation.parkingSpot?.spotNumber || "N/A"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Car className="w-4 h-4 text-muted-foreground" />
                                                <span className="text-foreground">
                                                    {reservation.vehicle?.licensePlate || "N/A"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-muted-foreground" />
                                                <span className="text-sm text-foreground">
                                                    {formatDate(reservation.startTime)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-foreground">
                                                {reservation.duration || "N/A"}h
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                                    reservation.status
                                                )}`}
                                            >
                                                {reservation.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => setSelectedReservation(reservation)}
                                                    className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                    title="Voir détails"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                {reservation.status !== "COMPLETED" &&
                                                    reservation.status !== "CANCELLED" && (
                                                        <button
                                                            onClick={() => handleCancelReservation(reservation.id)}
                                                            className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                                                            title="Annuler"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Reservation Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-card border border-border rounded-xl shadow-xl max-w-md w-full">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-xl font-bold text-foreground">
                                Nouvelle Réservation
                            </h2>
                        </div>
                        <form onSubmit={handleCreateReservation} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Place de Parking
                                </label>
                                <select
                                    name="parkingSpotId"
                                    required
                                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value="">Sélectionner une place</option>
                                    {parkingSpots.map((spot) => (
                                        <option key={spot.id} value={spot.id}>
                                            Place {spot.spotNumber} - {spot.type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Véhicule
                                </label>
                                <select
                                    name="vehicleId"
                                    required
                                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value="">Sélectionner un véhicule</option>
                                    {vehicles.map((vehicle) => (
                                        <option key={vehicle.id} value={vehicle.id}>
                                            {vehicle.licensePlate} - {vehicle.brand} {vehicle.model}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Date et Heure de Début
                                </label>
                                <input
                                    type="datetime-local"
                                    name="startTime"
                                    required
                                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Durée (heures)
                                </label>
                                <input
                                    type="number"
                                    name="duration"
                                    min="1"
                                    max="24"
                                    required
                                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                                >
                                    Créer
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Reservation Details Modal */}
            {selectedReservation && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-card border border-border rounded-xl shadow-xl max-w-md w-full">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-xl font-bold text-foreground">
                                Détails de la Réservation
                            </h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Place</p>
                                <p className="text-lg font-semibold text-foreground">
                                    Place {selectedReservation.parkingSpot?.spotNumber || "N/A"}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Véhicule</p>
                                <p className="text-lg font-semibold text-foreground">
                                    {selectedReservation.vehicle?.licensePlate || "N/A"}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Date et Heure</p>
                                <p className="text-lg font-semibold text-foreground">
                                    {formatDate(selectedReservation.startTime)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Durée</p>
                                <p className="text-lg font-semibold text-foreground">
                                    {selectedReservation.duration || "N/A"} heures
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Statut</p>
                                <span
                                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                        selectedReservation.status
                                    )}`}
                                >
                                    {selectedReservation.status}
                                </span>
                            </div>
                            <button
                                onClick={() => setSelectedReservation(null)}
                                className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors mt-4"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
