import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import { Navigation } from "./components/Navigation";
import { AdminSidebar } from "./components/AdminSidebar";
import { ClientSidebar } from "./components/ClientSidebar";
import { HomePage } from "./components/HomePage";
import { LoginPage } from "./components/LoginPage";
import { RegisterPage } from "./components/RegisterPage";
import { Dashboard } from "./components/Dashboard";
import { ClientDashboard } from "./components/ClientDashboard";
import { ParkingSpotsPage } from "./components/ParkingSpotsPage";
import { ReservationsPage } from "./components/ReservationsPage";
import { ClientReservationsPage } from "./components/ClientReservationsPage";
import { VehiclesPage } from "./components/VehiclesPage";
import { UsersPage } from "./components/UsersPage";
import { PaymentsPage } from "./components/PaymentsPage";
import { ClientPaymentsPage } from "./components/ClientPaymentsPage";
import { ReportsPage } from "./components/ReportsPage";
import { SettingsPage } from "./components/SettingsPage";
import { ParkingMapPage } from "./components/ParkingMapPage";
import { BookingPage } from "./components/BookingPage";
import { ContactPage } from "./components/ContactPage";
import { PublicPaymentPage } from "./components/PublicPaymentPage";
import { GateMonitorPage } from "./components/GateMonitorPage";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "./api/authService";

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(authService.isAuthenticated());
      setLoading(false);
    };

    checkAuth();

    // Écouter les changements d'authentification
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Role-Based Route Component
const RoleBasedRoute = ({
  children,
  allowedRoles
}: {
  children: React.ReactNode;
  allowedRoles: string[];
}) => {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [redirectPath, setRedirectPath] = useState("/");

  useEffect(() => {
    const checkRole = () => {
      const userRole = authService.getUserRole();

      if (!userRole) {
        setIsAuthorized(false);
        setRedirectPath("/login");
      } else {
        const authorized = allowedRoles.some(role =>
          userRole.toUpperCase() === role.toUpperCase()
        );
        setIsAuthorized(authorized);

        // Rediriger vers le dashboard approprié selon le rôle
        if (!authorized) {
          if (authService.isAdmin()) {
            setRedirectPath("/dashboard");
          } else if (authService.isClient()) {
            setRedirectPath("/client/dashboard");
          } else {
            setRedirectPath("/");
          }
        }
      }
      setLoading(false);
    };

    checkRole();
  }, [allowedRoles]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};

// Admin Layout Component
const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
    toast.info("Déconnexion réussie");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar onLogout={handleLogout} />
      <main className="flex-1 p-6 ml-64"> {/* ml-64 pour la sidebar */}
        {children}
      </main>
    </div>
  );
};

// Client Layout Component
const ClientLayout = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
    toast.info("Déconnexion réussie");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <ClientSidebar onLogout={handleLogout} />
      <main className="flex-1 p-6 ml-64"> {/* ml-64 pour la sidebar */}
        {children}
      </main>
    </div>
  );
};

// Main Layout Component for Public Pages
const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pt-16"> {/* Padding pour compenser le header fixe */}
        {children}
      </main>
    </div>
  );
};

// Main App Component
export default function App() {
  const handleLogin = async (email: string, password: string) => {
    try {
      // Appel au backend Spring Boot
      // TODO: Implémenter l'appel réel à /api/auth/login
      // Pour l'instant, simulation
      await authService.login({ email, password });
      window.dispatchEvent(new Event('storage'));
      toast.success("Connexion réussie !");
      return true;
    } catch (error) {
      toast.error("Échec de la connexion. Vérifiez vos identifiants.");
      return false;
    }
  };

  const handleRegister = async (data: any) => {
    try {
      const registerData = {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role: data.role || "user"
      };

      const response = await authService.register(registerData);

      if (response.token) {
        // Redéclencher l'état pour que Navigation et ProtectedRoute voient le changement
        window.dispatchEvent(new Event('storage'));
        toast.success("Compte créé et connecté avec succès !");
        return true;
      }

      toast.success("Compte créé avec succès ! Connectez-vous.");
      return true;
    } catch (error: any) {
      console.error("Erreur register:", error);
      const message = error.response?.data || "Erreur lors de la création du compte.";
      toast.error(message);
      return false;
    }
  };

  // Fonction pour gérer la navigation vers des sections spécifiques
  const handleNavigateToSection = (section: string) => {
    if (window.location.pathname !== '/' && window.location.pathname !== '/home') {
      // Si on n'est pas sur la page d'accueil, on y redirige d'abord
      window.location.href = `/#${section}`;
    } else {
      // Si on est déjà sur la page d'accueil, on scroll vers la section
      const element = document.getElementById(section);
      if (element) {
        const headerHeight = 64; // Hauteur du header fixe
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerHeight;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
  };

  return (
    <Router>
      <Routes>
        {/* Page d'accueil avec gestion des sections */}
        <Route path="/" element={
          <MainLayout>
            <HomePage onNavigateToSection={handleNavigateToSection} />
          </MainLayout>
        } />

        <Route path="/home" element={
          <MainLayout>
            <HomePage onNavigateToSection={handleNavigateToSection} />
          </MainLayout>
        } />

        {/* Pages About et Pricing redirigent vers l'accueil avec ancre */}
        <Route path="/about" element={<Navigate to="/#about" replace />} />
        <Route path="/pricing" element={<Navigate to="/#pricing" replace />} />

        {/* Autres pages publiques */}
        <Route path="/login" element={
          <MainLayout>
            <LoginPage onLogin={handleLogin} />
          </MainLayout>
        } />

        <Route path="/register" element={
          <MainLayout>
            <RegisterPage onRegister={handleRegister} />
          </MainLayout>
        } />

        <Route path="/parking-map" element={
          <MainLayout>
            <ParkingMapPage />
          </MainLayout>
        } />

        <Route path="/booking" element={
          <MainLayout>
            <BookingPage />
          </MainLayout>
        } />

        <Route path="/contact" element={
          <MainLayout>
            <ContactPage />
          </MainLayout>
        } />

        <Route path="/pay" element={
          <PublicPaymentPage />
        } />

        {/* Routes Admin avec protection par rôle */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/parking-spots" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <ParkingSpotsPage />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/gate-monitor" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <GateMonitorPage />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/reservations" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <ReservationsPage />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/vehicles" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <VehiclesPage />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/users" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <UsersPage />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/payments" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <PaymentsPage />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/reports" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <ReportsPage />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/settings" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
              <AdminLayout>
                <SettingsPage />
              </AdminLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        {/* Routes Client avec protection par rôle */}
        <Route path="/client/dashboard" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['USER', 'user', 'CLIENT', 'client']}>
              <ClientLayout>
                <ClientDashboard />
              </ClientLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/client/reservations" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['USER', 'user', 'CLIENT', 'client']}>
              <ClientLayout>
                <ClientReservationsPage />
              </ClientLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/client/payments" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['USER', 'user', 'CLIENT', 'client']}>
              <ClientLayout>
                <ClientPaymentsPage />
              </ClientLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        {/* Route de fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster />
    </Router>
  );
}