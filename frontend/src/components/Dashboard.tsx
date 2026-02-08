import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ParkingCircle, CheckCircle, XCircle, DollarSign, Clock, LayoutDashboard, RefreshCw } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { sessionService, DashboardStats } from "../api/sessionService";
import { createSocketClient } from "../api/socketService";
import { Button } from "./ui/button";
import { toast } from "sonner";

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await sessionService.getStats();
      setStats(data);
    } catch (error) {
      console.error("Erreur stats:", error);
      toast.error("Impossible de charger les statistiques réelles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Écouter les mises à jour via WebSocket
    const client = createSocketClient((message: any) => {
      // Si on reçoit n'importe quel événement parking ou un signal dédié
      console.log("📢 Dashboard: Signal reçu via WebSocket");
      fetchStats();
    });

    client.onConnect = (frame) => {
      client.subscribe('/topic/stats', (message) => {
        if (message.body === "UPDATE") {
          console.log("📢 Dashboard: Mise à jour des stats demandée");
          fetchStats();
        }
      });
      // S'abonner aussi aux événements gate pour mettre à jour les activités récentes
      client.subscribe('/topic/gate-events', (message) => {
        console.log("📢 Dashboard: Nouvel événement portail détecté");
        fetchStats();
      });
    };

    client.activate();

    // Refresh fallback every 60 seconds
    const interval = setInterval(fetchStats, 60000);

    return () => {
      client.deactivate();
      clearInterval(interval);
    };
  }, []);

  // Données fallback si le backend n'est pas prêt
  const dashboardCards = [
    {
      title: "Total Places",
      value: stats?.totalSpots || "120",
      icon: ParkingCircle,
      color: "bg-blue-500",
      change: "+0%",
    },
    {
      title: "Places Occupées",
      value: stats?.occupiedSpots || "0",
      icon: XCircle,
      color: "bg-red-500",
      change: stats ? `${Math.round((stats.occupiedSpots / stats.totalSpots) * 100)}%` : "0%",
    },
    {
      title: "Places Libres",
      value: stats?.freeSpots || "120",
      icon: CheckCircle,
      color: "bg-green-500",
      change: stats ? `${Math.round((stats.freeSpots / stats.totalSpots) * 100)}%` : "100%",
    },
    {
      title: "Revenu du Jour",
      value: stats ? `${stats.todayRevenue} FCFA` : "0 FCFA",
      icon: DollarSign,
      color: "bg-primary",
      change: "+0%",
    },
  ];

  const occupancyData = [
    { name: "Occupé", value: stats?.occupiedSpots || 0, color: "#FF4C4C" },
    { name: "Disponible", value: stats?.freeSpots || 120, color: "#00C896" },
  ];

  const paymentsData = [
    { day: "Lun", amount: 890 },
    { day: "Mar", amount: 1200 },
    { day: "Mer", amount: 950 },
    { day: "Jeu", amount: 1100 },
    { day: "Ven", amount: 1400 },
    { day: "Sam", amount: 1650 },
    { day: "Dim", amount: 1300 },
  ];

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: "Poppins, sans-serif" }}>Dashboard Admin</h1>
          <p className="text-muted-foreground italic flex items-center gap-2">
            <LayoutDashboard size={16} /> Vue d'ensemble de ParkWise en temps réel
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchStats} disabled={loading}>
          <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualiser
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="border-none shadow-md hover:shadow-lg transition-shadow bg-white/50 dark:bg-slate-900/50 backdrop-blur">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.color} w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.change.startsWith('+') ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                    {stat.change}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-1 uppercase tracking-wider font-semibold">{stat.title}</p>
                <p className="text-3xl font-black tracking-tighter" style={{ fontFamily: "Poppins, sans-serif" }}>
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Secton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp size={20} className="text-primary" /> Revenues Hebdomadaires
            </CardTitle>
            <CardDescription>Évolution des encaissements sur les 7 derniers jours</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={paymentsData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="amount" fill="currentColor" className="text-primary" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle>Taux d'Occupation</CardTitle>
            <CardDescription>État actuel des places</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-0">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {occupancyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
              {occupancyData.map((d) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-xs font-medium">{d.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="border-none shadow-md">
        <CardHeader>
          <CardTitle>Activités Récentes du Portail</CardTitle>
          <CardDescription>Flux en direct des entrées, sorties et paiements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.recentActivities && stats.recentActivities.length > 0 ? (
              stats.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${activity.type === 'ENTRÉE' ? 'bg-blue-100 text-blue-600' :
                      activity.type === 'SORTIE' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
                      }`}>
                      {activity.type === 'ENTRÉE' ? <ArrowInIcon /> : <ArrowOutIcon />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{activity.type}</span>
                        <span className="text-xs font-mono bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded leading-none text-slate-600 dark:text-slate-400">
                          {activity.id.substring(0, 8)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium flex items-center gap-1.5 justify-end">
                      <Clock size={14} className="text-muted-foreground" />
                      {activity.timeAgo}
                    </p>
                    <div className="flex items-center gap-1 justify-end mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] uppercase font-bold text-green-600">En direct</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground italic">
                Aucune activité enregistrée pour le moment.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;900&display=swap');
      `}</style>
    </div>
  );
}

// Icons
function ArrowInIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M13.8 12H3" />
    </svg>
  );
}

function ArrowOutIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 19H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l-5-5 5-5M11 12h10" />
    </svg>
  );
}

function TrendingUp(props: any) {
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
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  )
}
