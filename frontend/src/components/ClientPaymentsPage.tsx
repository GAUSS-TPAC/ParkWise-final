import { useState, useEffect } from "react";
import { CreditCard, CheckCircle, XCircle, Clock, DollarSign } from "lucide-react";
import { paymentService } from "../api/paymentService";
import { authService } from "../api/authService";
import { toast } from "sonner";

export const ClientPaymentsPage = () => {
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("CREDIT_CARD");
    const [processingPayment, setProcessingPayment] = useState(false);

    const user = authService.getCurrentUser();

    useEffect(() => {
        loadPayments();
    }, []);

    const loadPayments = async () => {
        try {
            setLoading(true);
            const allPayments = await paymentService.getAllPayments();

            // Filtrer les paiements de l'utilisateur
            const userPayments = allPayments.filter(
                (p: any) => p.user?.email === user?.email
            );

            setPayments(userPayments);
        } catch (error) {
            console.error("Erreur chargement paiements:", error);
            toast.error("Erreur lors du chargement des paiements");
        } finally {
            setLoading(false);
        }
    };

    const handleSimulatePayment = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
            toast.error("Veuillez entrer un montant valide");
            return;
        }

        try {
            setProcessingPayment(true);

            // Simulation du processus de paiement
            await new Promise((resolve) => setTimeout(resolve, 2000));

            const paymentData = {
                userId: user?.id,
                amount: parseFloat(paymentAmount),
                paymentMethod: paymentMethod,
                status: "COMPLETED",
            };

            await paymentService.createPayment(paymentData);

            toast.success("Paiement effectué avec succès !");
            setShowPaymentModal(false);
            setPaymentAmount("");
            loadPayments();
        } catch (error: any) {
            console.error("Erreur paiement:", error);
            toast.error(error.response?.data || "Erreur lors du paiement");
        } finally {
            setProcessingPayment(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status?.toUpperCase()) {
            case "COMPLETED":
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case "PENDING":
                return <Clock className="w-5 h-5 text-yellow-500" />;
            case "FAILED":
                return <XCircle className="w-5 h-5 text-red-500" />;
            default:
                return <Clock className="w-5 h-5 text-gray-500" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case "COMPLETED":
                return "bg-green-500/10 text-green-500 border-green-500/20";
            case "PENDING":
                return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
            case "FAILED":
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

    const totalPaid = payments
        .filter((p) => p.status === "COMPLETED")
        .reduce((sum, p) => sum + (p.amount || 0), 0);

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
                    <h1 className="text-3xl font-bold text-foreground">Mes Paiements</h1>
                    <p className="text-muted-foreground mt-2">
                        Historique et gestion de vos paiements
                    </p>
                </div>
                <button
                    onClick={() => setShowPaymentModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-md"
                >
                    <CreditCard className="w-5 h-5" />
                    Nouveau Paiement
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Total Payé</p>
                            <p className="text-3xl font-bold text-foreground mt-2">
                                {totalPaid.toFixed(2)} €
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-green-500" />
                        </div>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Paiements Réussis</p>
                            <p className="text-3xl font-bold text-foreground mt-2">
                                {payments.filter((p) => p.status === "COMPLETED").length}
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-blue-500" />
                        </div>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Total Transactions</p>
                            <p className="text-3xl font-bold text-foreground mt-2">
                                {payments.length}
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-purple-500" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Payments List */}
            <div className="bg-card border border-border rounded-xl shadow-sm">
                <div className="p-6 border-b border-border">
                    <h2 className="text-xl font-bold text-foreground">Historique des Paiements</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-muted/50 border-b border-border">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Date
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Montant
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Méthode
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Statut
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    Référence
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {payments.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center">
                                        <CreditCard className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">Aucun paiement</p>
                                    </td>
                                </tr>
                            ) : (
                                payments.map((payment) => (
                                    <tr
                                        key={payment.id}
                                        className="hover:bg-muted/30 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-foreground">
                                                {payment.createdAt ? formatDate(payment.createdAt) : "N/A"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-semibold text-foreground">
                                                {payment.amount?.toFixed(2) || "0.00"} €
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-foreground">
                                                {payment.paymentMethod || "N/A"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {getStatusIcon(payment.status)}
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                                        payment.status
                                                    )}`}
                                                >
                                                    {payment.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-muted-foreground font-mono">
                                                #{payment.id}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-card border border-border rounded-xl shadow-xl max-w-md w-full">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-xl font-bold text-foreground">
                                Simuler un Paiement
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Cette simulation créera un paiement fictif
                            </p>
                        </div>
                        <form onSubmit={handleSimulatePayment} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Montant (€)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={paymentAmount}
                                    onChange={(e) => setPaymentAmount(e.target.value)}
                                    placeholder="10.00"
                                    required
                                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">
                                    Méthode de Paiement
                                </label>
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value="CREDIT_CARD">Carte de Crédit</option>
                                    <option value="DEBIT_CARD">Carte de Débit</option>
                                    <option value="PAYPAL">PayPal</option>
                                    <option value="CASH">Espèces</option>
                                </select>
                            </div>

                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                                <p className="text-sm text-blue-600 dark:text-blue-400">
                                    💡 Ce paiement sera automatiquement marqué comme "COMPLETED" pour la simulation
                                </p>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowPaymentModal(false)}
                                    disabled={processingPayment}
                                    className="flex-1 px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors disabled:opacity-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={processingPayment}
                                    className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {processingPayment ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            Traitement...
                                        </>
                                    ) : (
                                        "Payer"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
