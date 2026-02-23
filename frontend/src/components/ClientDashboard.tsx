import { useState, useEffect } from "react";
import { Calendar, Car, CreditCard, Clock, MapPin } from "lucide-react";
import { reservationService } from "../api/reservationService";
import { paymentService } from "../api/paymentService";
import { authService } from "../api/authService";
import { toast } from "sonner";

export const ClientDashboard = () => {
    const [stats, setStats] = useState({
        activeReservations: 0,
        totalReservations: 0,
        totalSpent: 0,
        upcomingReservations: 0,
    });
    const [recentReservations, setRecentReservations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const user = authService.getCurrentUser();

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // Charger les réservations
            const reservations = await reservationService.getAllReservations();
            const userReservations = reservations.filter(
                (r: any) => r.user?.email === user?.email
            );

            // Calculer les statistiques
            const now = new Date();
            const activeReservations = userReservations.filter(
                (r: any) => r.status === "ACTIVE" || r.status === "CONFIRMED"
            );
            const upcomingReservations = userReservations.filter((r: any) => {
                const startDate = new Date(r.startTime);
                return startDate > now && r.status !== "CANCELLED";
            });

            // Charger les paiements pour calculer le total dépensé
            let totalSpent = 0;
            try {
                const payments = await paymentService.getAllPayments();
                const userPayments = payments.filter(
                    (p: any) => p.user?.email === user?.email && p.status === "COMPLETED"
                );
                totalSpent = userPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
            } catch (error) {
                console.error("Erreur chargement paiements:", error);
            }

            setStats({
                activeReservations: activeReservations.length,
                totalReservations: userReservations.length,
                totalSpent,
                upcomingReservations: upcomingReservations.length,
            });

            // Garder les 5 dernières réservations
            setRecentReservations(
                userReservations
                    .sort((a: any, b: any) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
                    .slice(0, 5)
            );
        } catch (error) {
            console.error("Erreur chargement dashboard:", error);
            toast.error("Erreur lors du chargement des données");
        } finally {
            setLoading(false);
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
            <div>
                <h1 className="text-3xl font-bold text-foreground">
                    Bienvenue, {user?.fullName || "Utilisateur"} 👋
                </h1>
                <p className="text-muted-foreground mt-2">
                    Voici un aperçu de vos activités de stationnement
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Réservations Actives</p>
                            <p className="text-3xl font-bold text-foreground mt-2">
                                {stats.activeReservations}
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-green-500" />
                        </div>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">À Venir</p>
                            <p className="text-3xl font-bold text-foreground mt-2">
                                {stats.upcomingReservations}
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                            <Clock className="w-6 h-6 text-blue-500" />
                        </div>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Total Réservations</p>
                            <p className="text-3xl font-bold text-foreground mt-2">
                                {stats.totalReservations}
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                            <Car className="w-6 h-6 text-purple-500" />
                        </div>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Total Dépensé</p>
                            <p className="text-3xl font-bold text-foreground mt-2">
                                {stats.totalSpent.toFixed(2)} €
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-orange-500" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Reservations */}
            <div className="bg-card border border-border rounded-xl shadow-sm">
                <div className="p-6 border-b border-border">
                    <h2 className="text-xl font-bold text-foreground">Réservations Récentes</h2>
                </div>
                <div className="p-6">
                    {recentReservations.length === 0 ? (
                        <div className="text-center py-12">
                            <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">Aucune réservation pour le moment</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {recentReservations.map((reservation) => (
                                <div
                                    key={reservation.id}
                                    className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                            <MapPin className="w-6 h-6 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-foreground">
                                                Place {reservation.parkingSpot?.spotNumber || "N/A"}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatDate(reservation.startTime)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="font-semibold text-foreground">
                                                {reservation.vehicle?.licensePlate || "N/A"}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Durée: {reservation.duration || "N/A"}h
                                            </p>
                                        </div>
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                                reservation.status
                                            )}`}
                                        >
                                            {reservation.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
