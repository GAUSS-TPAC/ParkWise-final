import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
    Camera,
    Car,
    ArrowRight,
    ArrowLeft,
    AlertCircle,
    CheckCircle2,
    Clock,
    Activity,
    History,
    Play
} from "lucide-react";
import { gateService, GateResponse } from "../api/gateService";
import { createSocketClient } from "../api/socketService";
import { toast } from "sonner";

export function GateMonitorPage() {
    const [lastEntry, setLastEntry] = useState<GateResponse | null>(null);
    const [lastExit, setLastExit] = useState<GateResponse | null>(null);
    const [simulatedPlate, setSimulatedPlate] = useState("AB-123-CD");
    const [processing, setProcessing] = useState(false);
    const [socketConnected, setSocketConnected] = useState(false);

    // Refs pour l'upload d'images réelles
    const entryFileRef = useRef<HTMLInputElement>(null);
    const exitFileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const client = createSocketClient((event: GateResponse) => {
            console.log("📨 Événement WebSocket reçu:", event);
            if (event.action === "OPEN_GATE" && !event.amountDue) {
                setLastEntry(event);
            } else {
                setLastExit(event);
            }
        });

        client.onConnect = (frame) => {
            setSocketConnected(true);
            console.log('✅ WebSocket Connecté dans GateMonitor');
            client.subscribe('/topic/gate-events', (message) => {
                if (message.body) {
                    const event = JSON.parse(message.body);
                    if (event.action === "OPEN_GATE" && (event.paymentStatus === "NOT_REQUIRED" || event.paymentStatus === "PAID")) {
                        // C'est soit une entrée, soit une sortie autorisée
                        // On peut deviner selon gateId si présent, ou juste la logique métier
                        // Pour l'instant on met à jour le dernier portail concerné
                        if (event.message?.toLowerCase().includes("bienvenue") || event.action === "OPEN_GATE") {
                            // On peut faire plus fin, mais pour la démo:
                            setLastEntry(prev => {
                                // Si c'est un message de bienvenue, c'est l'entrée
                                if (event.message?.toLowerCase().includes("bienvenue")) return event;
                                return prev;
                            });
                            setLastExit(prev => {
                                // Si c'est un message de sortie (payment status paid), c'est la sortie
                                if (event.paymentStatus === "PAID" || event.action === "WAIT_PAYMENT") return event;
                                return prev;
                            });
                        }
                    } else if (event.action === "WAIT_PAYMENT") {
                        setLastExit(event);
                    }
                }
            });
        };

        client.onDisconnect = () => setSocketConnected(false);
        client.activate();

        return () => {
            client.deactivate();
        };
    }, []);

    // Simulation d'une entrée avec une plaque saisie (vitesse)
    const simulateEntry = async () => {
        try {
            setProcessing(true);
            const blob = new Blob([""], { type: "image/jpeg" });
            const file = new File([blob], "entry_test.jpg", { type: "image/jpeg" });

            const response = await gateService.processEntry(file, "GATE_ENTRY_1");
            setLastEntry(response);
            toast.success("Simulation Entrée réussie !");
        } catch (error) {
            console.error("Simulation error:", error);
            toast.error("Échec de la simulation d'entrée.");
        } finally {
            setProcessing(false);
        }
    };

    // TEST RÉEL : Envoyer une image via le bouton upload
    const handleEntryFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setProcessing(true);
            toast.info("OCR en cours sur l'image envoyée...");
            const response = await gateService.processEntry(file);
            setLastEntry(response);
            if (response.authorized) {
                toast.success(`Succès OCR : ${response.licensePlate} - Entrée autorisée`);
            } else {
                toast.error(`Erreur : ${response.message}`);
            }
        } catch (error) {
            toast.error("Erreur lors du traitement OCR de l'image.");
        } finally {
            setProcessing(false);
            if (entryFileRef.current) entryFileRef.current.value = "";
        }
    };

    const handleExitFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setProcessing(true);
            toast.info("OCR en cours sur la sortie...");
            const response = await gateService.processExit(file);
            setLastExit(response);
            if (response.authorized) {
                toast.success(`Succès OCR : ${response.licensePlate} - Sortie autorisée`);
            } else if (response.action === "WAIT_PAYMENT") {
                toast.warning(`Paiement requis pour ${response.licensePlate} : ${response.amountDue} FCFA`);
            }
        } catch (error) {
            toast.error("Erreur lors du traitement OCR.");
        } finally {
            setProcessing(false);
            if (exitFileRef.current) exitFileRef.current.value = "";
        }
    };

    const simulateExit = async () => {
        try {
            setProcessing(true);
            const blob = new Blob([""], { type: "image/jpeg" });
            const file = new File([blob], "exit_test.jpg", { type: "image/jpeg" });

            const response = await gateService.processExit(file);
            setLastExit(response);

            if (response.authorized) {
                toast.success("Simulation Sortie : Barrière ouverte !");
            } else {
                toast.info("Simulation Sortie : Paiement requis.");
            }
        } catch (error) {
            console.error("Simulation error:", error);
            toast.error("Échec de la simulation de sortie.");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: "Poppins, sans-serif" }}>Contrôle des Portails</h1>
                    <p className="text-muted-foreground flex items-center gap-2">
                        <Activity size={16} className="text-green-500" /> Surveillance et simulation des barrières en temps réel
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Portail Entrée */}
                <Card className="border-none shadow-lg bg-white/50 dark:bg-slate-900/50 backdrop-blur">
                    <CardHeader className="bg-blue-500/10 border-b border-blue-500/10">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-blue-500 rounded-lg text-white">
                                    <ArrowRight size={20} />
                                </div>
                                <CardTitle>Portail ENTRÉE</CardTitle>
                            </div>
                            <Badge variant="outline" className={socketConnected ? "bg-green-100 text-green-700 border-none" : "bg-red-100 text-red-700 border-none"}>
                                {socketConnected ? "LIVE" : "DÉCONNECTÉ"}
                            </Badge>
                        </div>
                        <CardDescription>ID: GATE_ENTRY_1 • Localisation: Entrée Principale</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 text-center space-y-6">
                        {!lastEntry ? (
                            <div className="py-12 flex flex-col items-center opacity-40">
                                <Camera size={64} className="mb-4" />
                                <p>Aucune activité récente sur ce portail</p>
                            </div>
                        ) : (
                            <div className="animate-in fade-in zoom-in duration-300">
                                <div className="inline-block p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-4 border-2 border-primary/20">
                                    <p className="text-3xl font-black font-mono tracking-widest">{lastEntry.licensePlate}</p>
                                </div>
                                <div className="space-y-2">
                                    <p className="font-semibold text-lg">{lastEntry.message}</p>
                                    <p className="text-sm text-muted-foreground">Confiance OCR: {(lastEntry.confidence! * 100).toFixed(1)}%</p>
                                    <Badge className="bg-green-500">OUVERT</Badge>
                                </div>
                            </div>
                        )}

                        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Simuler un passage</p>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Numéro de plaque"
                                    value={simulatedPlate}
                                    onChange={(e) => setSimulatedPlate(e.target.value)}
                                    className="font-mono text-center uppercase tracking-widest"
                                />
                                <Button onClick={simulateEntry} disabled={processing} className="bg-blue-600">
                                    {processing ? <RefreshCw className="animate-spin" /> : <Play size={16} />}
                                </Button>
                            </div>
                            <div className="flex flex-col gap-2 pt-2">
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    ref={entryFileRef}
                                    onChange={handleEntryFileUpload}
                                />
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full border-blue-200 text-blue-700 hover:bg-blue-50"
                                    onClick={() => entryFileRef.current?.click()}
                                    disabled={processing}
                                >
                                    <Camera size={14} className="mr-2" />
                                    Tester avec une VRAIE IMAGE
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="text-[10px] text-muted-foreground flex justify-between bg-slate-50 dark:bg-slate-800/20 rounded-b-xl border-t border-slate-200 dark:border-slate-800">
                        <span>Dernière synchronisation: {new Date().toLocaleTimeString()}</span>
                        <span className="flex items-center gap-1"><Clock size={10} /> Latence: 12ms</span>
                    </CardFooter>
                </Card>

                {/* Portail Sortie */}
                <Card className="border-none shadow-lg bg-white/50 dark:bg-slate-900/50 backdrop-blur">
                    <CardHeader className="bg-orange-500/10 border-b border-orange-500/10">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-orange-500 rounded-lg text-white">
                                    <ArrowLeft size={20} />
                                </div>
                                <CardTitle>Portail SORTIE</CardTitle>
                            </div>
                            <Badge variant="outline" className="bg-green-100 text-green-700 border-none">ACTIF</Badge>
                        </div>
                        <CardDescription>ID: GATE_EXIT_1 • Localisation: Sortie Secteur A</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 text-center space-y-6">
                        {!lastExit ? (
                            <div className="py-12 flex flex-col items-center opacity-40">
                                <Camera size={64} className="mb-4" />
                                <p>Aucune activité récente sur ce portail</p>
                            </div>
                        ) : (
                            <div className="animate-in fade-in zoom-in duration-300">
                                <div className="inline-block p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-4 border-2 border-orange-500/20">
                                    <p className="text-3xl font-black font-mono tracking-widest">{lastExit.licensePlate}</p>
                                </div>
                                <div className="space-y-3">
                                    <p className="font-semibold text-lg">{lastExit.message}</p>
                                    {lastExit.amountDue && (
                                        <p className="text-2xl font-bold text-orange-600">{lastExit.amountDue} FCFA</p>
                                    )}
                                    {lastExit.authorized ? (
                                        <Badge className="bg-green-500">OUVERT</Badge>
                                    ) : (
                                        <div className="flex flex-col gap-2 items-center">
                                            <Badge className="bg-red-500">PAIEMENT REQUIS</Badge>
                                            {lastExit.action === "WAIT_PAYMENT" && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="mt-2 text-xs border-orange-200 hover:bg-orange-50 text-orange-700"
                                                    onClick={() => window.open(`/pay?plate=${lastExit.licensePlate}`, '_blank')}
                                                >
                                                    💳 Simuler Paiement Client
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Simuler un passage</p>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Numéro de plaque"
                                    value={simulatedPlate}
                                    onChange={(e) => setSimulatedPlate(e.target.value)}
                                    className="font-mono text-center uppercase tracking-widest"
                                />
                                <Button onClick={simulateExit} disabled={processing} className="bg-orange-600">
                                    {processing ? <RefreshCw className="animate-spin" /> : <Play size={16} />}
                                </Button>
                            </div>
                            <div className="flex flex-col gap-2 pt-2">
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    ref={exitFileRef}
                                    onChange={handleExitFileUpload}
                                />
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full border-orange-200 text-orange-700 hover:bg-orange-50"
                                    onClick={() => exitFileRef.current?.click()}
                                    disabled={processing}
                                >
                                    <Camera size={14} className="mr-2" />
                                    Tester SORTIE avec IMAGE
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="text-[10px] text-muted-foreground flex justify-between bg-slate-50 dark:bg-slate-800/20 rounded-b-xl border-t border-slate-200 dark:border-slate-800">
                        <span>Dernière synchronisation: {new Date().toLocaleTimeString()}</span>
                        <span className="flex items-center gap-1"><Clock size={10} /> Latence: 8ms</span>
                    </CardFooter>
                </Card>
            </div>

            {/* Historique rapide */}
            <h2 className="text-xl font-bold mt-8 flex items-center gap-2">
                <History size={20} /> Journal des Événements
            </h2>
            <Card className="border-none shadow-md overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-800 p-4 font-mono text-xs space-y-2 max-h-60 overflow-y-auto">
                    <p className="text-green-600 flex items-center gap-2">[SUCCESS] [{new Date().toLocaleTimeString()}] Système ParkWise prêt pour surveillance des portails.</p>
                    <p className="text-slate-400 flex items-center gap-2">[INFO] [{new Date().toLocaleTimeString()}] Connexion établie avec le microservice OCR Python.</p>
                    <p className="text-slate-400 flex items-center gap-2">[INFO] [{new Date().toLocaleTimeString()}] WebSocket connecté (Attente d'événements matériels...)</p>
                    {lastEntry && (
                        <p className="text-blue-500 flex items-center gap-2 font-bold animate-pulse">[GATE_ENTRY] [{new Date().toLocaleTimeString()}] Plaque {lastEntry.licensePlate} reconnue. Barrière ouverte.</p>
                    )}
                    {lastExit && (
                        <p className={lastExit.authorized ? "text-green-600" : "text-orange-500 font-bold"}>
                            [GATE_EXIT] [{new Date().toLocaleTimeString()}] Plaque {lastExit.licensePlate} reconnue. {lastExit.authorized ? "Autorisé." : "Paiement requis: " + lastExit.amountDue + " FCFA"}
                        </p>
                    )}
                </div>
            </Card>
        </div>
    );
}

function RefreshCw(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M3 21v-5h(5)" />
        </svg>
    )
}
