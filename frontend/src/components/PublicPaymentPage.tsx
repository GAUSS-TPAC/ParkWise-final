import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { toast } from "sonner";
import { 
  CreditCard, 
  Smartphone, 
  ChevronRight, 
  Search, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  AlertCircle,
  Car,
  Receipt,
  ArrowRight,
  Loader2
} from "lucide-react";
import axios from "axios";

// Configuration de l'API
const API_BASE_URL = "http://localhost:8085/api";

export function PublicPaymentPage() {
  const [searchParams] = useSearchParams();
  const [plateNumber, setPlateNumber] = useState(searchParams.get("plate") || "");
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState("MOBILE_MONEY");

  // Si une plaque est passée en paramètre URL, on cherche automatiquement
  useEffect(() => {
    if (searchParams.get("plate")) {
      handleSearch();
    }
  }, []);

  const handleSearch = async () => {
    if (!plateNumber) return;
    
    setLoading(true);
    try {
      // Backend: Recherche session active par plaque
      // Note: On utilise un endpoint personnalisé ou on filtre les sessions
      const response = await axios.get(`${API_BASE_URL}/gate/entry/active/${plateNumber}`);
      setSession(response.data);
      setPaymentSuccess(false);
    } catch (error: any) {
      console.error("Erreur recherche session:", error);
      toast.error("Aucune session active trouvée pour cette plaque.");
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!session) return;
    
    setPaymentLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/payment/process`, {
        sessionId: session.id,
        modePaiement: selectedMethod
      });
      
      if (response.data.success) {
        setPaymentSuccess(true);
        toast.success("Paiement effectué avec succès ! La barrière va s'ouvrir.");
      }
    } catch (error: any) {
      console.error("Erreur paiement:", error);
      toast.error("Échec du paiement. Veuillez réessayer.");
    } finally {
      setPaymentLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  // Simulation d'une session (pour la démo si le backend n'est pas lancé)
  const simulateSession = () => {
    setSession({
      id: "550e8400-e29b-41d4-a716-446655440000",
      licensePlate: plateNumber || "AB-123-CD",
      entryTime: new Date(Date.now() - 7500000).toISOString(),
      amount: 1250,
      durationMinutes: 125,
      status: "PAYMENT_PENDING"
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-lg z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground mb-4 shadow-xl shadow-primary/20">
            <Car size={32} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">ParkWise Pay</h1>
          <p className="text-muted-foreground italic">Réglez votre stationnement en quelques secondes</p>
        </div>

        {!session ? (
          <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
            <CardHeader>
              <CardTitle>Rechercher votre véhicule</CardTitle>
              <CardDescription>Entrez votre numéro de plaque d'immatriculation pour afficher le montant dû.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Ex: AB-123-CD" 
                  className="pl-10 h-12 text-lg font-mono uppercase tracking-widest"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
              </div>
              <Button 
                className="w-full h-12 text-lg font-semibold group" 
                onClick={handleSearch}
                disabled={loading || !plateNumber}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <>Rechercher <ChevronRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" /></>
                )}
              </Button>
              <div className="text-center">
                <button 
                  onClick={simulateSession}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors underline underline-offset-2"
                >
                  Mode démo : Simuler une session
                </button>
              </div>
            </CardContent>
          </Card>
        ) : paymentSuccess ? (
          <Card className="border-none shadow-2xl bg-white/80 dark:bg-green-900/10 backdrop-blur-xl text-center">
            <CardContent className="pt-12 pb-8 space-y-4">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 mb-4 scale-animation">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-2xl font-bold text-green-700 dark:text-green-400">Paiement Réussi !</h2>
              <p className="text-muted-foreground">
                Votre paiement a été validé. La barrière de sortie va s'ouvrir automatiquement pour le véhicule <span className="font-bold text-foreground">{session.licensePlate}</span>.
              </p>
              <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl inline-block mt-4">
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Référence de paiement</p>
                <p className="font-mono text-sm uppercase">PW-{Math.random().toString(36).substr(2, 9)}</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" onClick={() => window.location.reload()}>
                Fermer
              </Button>
            </CardFooter>
          </Card>
        ) : (
          <Card className="border-none shadow-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl">Détails de Session</CardTitle>
                <CardDescription>Veuillez vérifier les informations ci-dessous</CardDescription>
              </div>
              <Badge variant="outline" className="h-8 font-mono text-base px-3 bg-secondary/50">
                {session.licensePlate}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-800/50 flex flex-col gap-1 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Clock size={10} /> Entrée
                  </span>
                  <span className="font-semibold">{new Date(session.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-800/50 flex flex-col gap-1 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Smartphone size={10} /> Durée
                  </span>
                  <span className="font-semibold">{formatDuration(session.durationMinutes)}</span>
                </div>
              </div>

              <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10 text-center space-y-1">
                <p className="text-xs text-primary font-medium uppercase tracking-[0.2em]">Montant Total</p>
                <p className="text-5xl font-black text-primary tracking-tighter">
                  {session.amount} <span className="text-xl">FCFA</span>
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium">Choisir un mode de paiement</p>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setSelectedMethod("MOBILE_MONEY")}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${selectedMethod === "MOBILE_MONEY" ? "border-primary bg-primary/5 ring-4 ring-primary/10" : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"}`}
                  >
                    <Smartphone className={`${selectedMethod === "MOBILE_MONEY" ? "text-primary" : "text-slate-400"}`} size={24} />
                    <span className="text-xs mt-2 font-medium">Mobile Money</span>
                  </button>
                  <button 
                    onClick={() => setSelectedMethod("CARD")}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${selectedMethod === "CARD" ? "border-primary bg-primary/5 ring-4 ring-primary/10" : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"}`}
                  >
                    <CreditCard className={`${selectedMethod === "CARD" ? "text-primary" : "text-slate-400"}`} size={24} />
                    <span className="text-xs mt-2 font-medium">Carte Bancaire</span>
                  </button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button 
                className="w-full h-14 text-xl font-bold shadow-lg shadow-primary/25" 
                onClick={handlePayment}
                disabled={paymentLoading}
              >
                {paymentLoading ? (
                  <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                ) : (
                  <>Payer Maintenant <ArrowRight className="ml-2 h-6 w-6" /></>
                )}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1">
                <AlertCircle size={10} /> Transactions sécurisées par ParkWise Cameroon
              </p>
            </CardFooter>
          </Card>
        )}

        <div className="mt-12 text-center text-slate-400 text-sm">
          <p>© 2026 ParkWise System • Douala, Cameroun</p>
        </div>
      </div>
      
      <style>{`
        .scale-animation {
          animation: scaleIn 0.5s ease-out;
        }
        @keyframes scaleIn {
          from { transform: scale(0); }
          to { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
