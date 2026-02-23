import { Link, useLocation } from "react-router-dom";
import { Home, Calendar, CreditCard, LogOut, User, LayoutDashboard, Car } from "lucide-react";
import { authService } from "../api/authService";

interface ClientSidebarProps {
    onLogout: () => void;
}

export const ClientSidebar = ({ onLogout }: ClientSidebarProps) => {
    const location = useLocation();
    const user = authService.getCurrentUser();

    const menuItems = [
        { path: "/client/dashboard", label: "Tableau de Bord", icon: LayoutDashboard },
        { path: "/client/reservations", label: "Mes Réservations", icon: Calendar },
        { path: "/client/payments", label: "Mes Paiements", icon: CreditCard },
    ];

    const isActive = (path: string) => location.pathname === path;

    return (
        <aside className="w-64 bg-card border-r border-border min-h-screen flex flex-col shadow-lg z-50">
            {/* Header */}
            <div className="p-6 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-md">
                        <Car className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                        <h2 className="font-bold text-xl text-foreground" style={{ fontFamily: "Poppins, sans-serif" }}>ParkWise</h2>
                        <p className="text-xs text-muted-foreground font-medium">Espace Client</p>
                    </div>
                </div>
            </div>

            {/* User Info */}
            <div className="p-6 border-b border-border bg-muted/20">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                        <span className="text-primary font-bold text-lg">
                            {user?.fullName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
                        </span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                            {user?.fullName || "Utilisateur"}
                        </p>
                        <p className="text-xs text-muted-foreground truncate" title={user?.email}>
                            {user?.email}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`
                                flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 group
                                ${active
                                    ? "bg-primary text-primary-foreground shadow-md font-medium translate-x-1"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground hover:translate-x-1"
                                }
                            `}
                        >
                            <Icon className={`w-5 h-5 transition-colors ${active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"}`} />
                            <span>{item.label}</span>
                            {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Logout Button */}
            <div className="p-4 border-t border-border mt-auto">
                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 group"
                >
                    <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                    <span className="font-medium">Déconnexion</span>
                </button>
            </div>
        </aside>
    );
};
