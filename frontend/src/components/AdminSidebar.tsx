import {
  LayoutDashboard,
  ParkingCircle,
  Calendar,
  Car,
  CreditCard,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Building2,
  Monitor,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

interface AdminSidebarProps {
  onLogout: () => void;
}

export function AdminSidebar({ onLogout }: AdminSidebarProps) {
  const location = useLocation();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { id: "parking-spots", label: "Parking Spots", icon: ParkingCircle, path: "/parking-spots" },
    { id: "gate-monitor", label: "Gate Monitor", icon: Monitor, path: "/gate-monitor" },
    { id: "reservations", label: "Reservations", icon: Calendar, path: "/reservations" },
    { id: "vehicles", label: "Vehicles", icon: Car, path: "/vehicles" },
    { id: "payments", label: "Payments", icon: CreditCard, path: "/payments" },
    { id: "users", label: "Users", icon: Users, path: "/users" },
    { id: "reports", label: "Reports", icon: BarChart3, path: "/reports" },
    { id: "settings", label: "Settings", icon: Settings, path: "/settings" },
  ];

  // Helper function to check if menu item is active
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="w-64 bg-secondary min-h-screen flex flex-col">
      <div className="p-6 border-b border-white/10">
        <Link to="/dashboard" className="flex items-center gap-2">
          <Building2 className="h-8 w-8 text-primary" />
          <span className="text-xl text-white" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
            ParkWise
          </span>
        </Link>
      </div>

      <div className="flex-1 py-6">
        // Alternative approach for menu items
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <Link
              key={item.id}
              to={item.path}
              className="block w-full"
            >
              <button
                className={`w-full flex items-center gap-3 px-6 py-3 transition-colors ${active
                  ? "bg-primary/20 text-white border-r-4 border-primary"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
                  }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>

      <div className="p-6 border-t border-white/10">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-white/5 hover:text-white transition-colors rounded-lg"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}