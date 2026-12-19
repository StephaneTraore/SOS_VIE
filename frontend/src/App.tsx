import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import { BroadcastProvider } from './context/BroadcastContext';
import Logo from './components/common/Logo';

// Auth pages
import LandingPage from './pages/auth/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Citizen pages
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import CreateAlertPage from './pages/citizen/CreateAlertPage';
import AlertHistoryPage from './pages/citizen/AlertHistoryPage';
import ProfilePage from './pages/citizen/ProfilePage';
import NearbyFacilitiesPage from './pages/citizen/NearbyFacilitiesPage';

// Responder pages
import ResponderDashboard from './pages/responder/ResponderDashboard';
import ActiveAlertsPage from './pages/responder/ActiveAlertsPage';
import MapPage from './pages/responder/MapPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAlertsPage from './pages/admin/AdminAlertsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminStatsPage from './pages/admin/AdminStatsPage';
import AdminFacilitiesPage from './pages/admin/AdminFacilitiesPage';

// Service pages
import PoliceDashboard from './pages/police/PoliceDashboard';
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import FireDashboard from './pages/fire/FireDashboard';
import ServiceAdminPage from './pages/admin/ServiceAdminPage';
import DashboardLayout from './components/layout/DashboardLayout';
import CitizenLayout from './components/layout/CitizenLayout';

const roleDashboard: Record<string, string> = {
  citizen: '/citizen/dashboard',
  responder: '/responder/dashboard',
  admin: '/admin/dashboard',
  admin_police: '/admin-police/dashboard',
  admin_hospital: '/admin-hospital/dashboard',
  admin_fire: '/admin-fire/dashboard',
  police: '/police/dashboard',
  hospital: '/hospital/dashboard',
  fire: '/fire/dashboard',
};

function LoadingScreen() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 18, background: 'linear-gradient(135deg, #f6f9fc 0%, #e0f7fa 100%)' }}>
      <div style={{ position: 'relative', width: 56, height: 56 }}>
        <div style={{ position: 'absolute', inset: 0, border: '3px solid rgba(0,150,199,0.12)', borderTopColor: '#0096C7', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <div style={{ position: 'absolute', inset: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Logo size={44} shadow={false} /></div>
      </div>
      <p style={{ color: '#475569', fontSize: 13, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase' }}>Chargement</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function PrivateRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to={roleDashboard[user.role] || '/'} replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <LoadingScreen />;
  if (isAuthenticated && user) {
    return <Navigate to={roleDashboard[user.role] || '/'} replace />;
  }
  return <>{children}</>;
}

/** Routes sharing a persistent layout get one animation key, so moving between them doesn't flash. */
const SHELL_PREFIXES = ['/admin/', '/admin-police/', '/admin-hospital/', '/admin-fire/', '/police/', '/hospital/', '/fire/', '/citizen/', '/responder/'];
function transitionKey(pathname: string) {
  return SHELL_PREFIXES.find(p => pathname.startsWith(p)) ?? pathname;
}

/**
 * Only the incoming page is animated. With an exit animation the old page stays mounted for a moment after
 * logout and its <Navigate> redirects in a loop: Safari then throws ("history.replaceState() more than 100
 * times per 10 seconds") and the screen goes blank.
 */
function AppRoutes() {
  const location = useLocation();
  return (
      <motion.div
        key={transitionKey(location.pathname)}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
    <Routes location={location}>
      {/* Public */}
      <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Citizen routes */}
      <Route element={<PrivateRoute roles={['citizen']}><CitizenLayout /></PrivateRoute>}>
        <Route path="/citizen/dashboard" element={<CitizenDashboard />} />
        <Route path="/citizen/nearby" element={<NearbyFacilitiesPage />} />
        <Route path="/citizen/alert" element={<CreateAlertPage />} />
        <Route path="/citizen/history" element={<AlertHistoryPage />} />
        <Route path="/citizen/profile" element={<ProfilePage />} />
      </Route>

      {/* Responder routes */}
      <Route element={<PrivateRoute roles={['responder']}><CitizenLayout /></PrivateRoute>}>
        <Route path="/responder/dashboard" element={<ResponderDashboard />} />
        <Route path="/responder/alerts" element={<ActiveAlertsPage />} />
        <Route path="/responder/map" element={<MapPage />} />
        <Route path="/responder/profile" element={<ProfilePage />} />
      </Route>

      {/* Admin routes */}
      {/* Persistent sidebar layout: only the page content changes between these routes */}
      <Route element={<PrivateRoute roles={['admin']}><DashboardLayout /></PrivateRoute>}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/alerts" element={<AdminAlertsPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/facilities" element={<AdminFacilitiesPage />} />
        <Route path="/admin/stats" element={<AdminStatsPage />} />
      </Route>

      {/* Service Admin routes */}
      <Route element={<PrivateRoute roles={['admin_police']}><DashboardLayout /></PrivateRoute>}>
        <Route path="/admin-police/dashboard" element={<ServiceAdminPage />} />
        <Route path="/admin-police/profile" element={<ProfilePage />} />
      </Route>
      <Route element={<PrivateRoute roles={['admin_hospital']}><DashboardLayout /></PrivateRoute>}>
        <Route path="/admin-hospital/dashboard" element={<ServiceAdminPage />} />
        <Route path="/admin-hospital/profile" element={<ProfilePage />} />
      </Route>
      <Route element={<PrivateRoute roles={['admin_fire']}><DashboardLayout /></PrivateRoute>}>
        <Route path="/admin-fire/dashboard" element={<ServiceAdminPage />} />
        <Route path="/admin-fire/profile" element={<ProfilePage />} />
      </Route>

      {/* Police routes */}
      <Route element={<PrivateRoute roles={['police']}><DashboardLayout /></PrivateRoute>}>
        <Route path="/police/dashboard" element={<PoliceDashboard />} />
        <Route path="/police/incidents" element={<PoliceDashboard />} />
        <Route path="/police/profile" element={<ProfilePage />} />
      </Route>

      {/* Hospital routes */}
      <Route element={<PrivateRoute roles={['hospital']}><DashboardLayout /></PrivateRoute>}>
        <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
        <Route path="/hospital/urgences" element={<HospitalDashboard />} />
        <Route path="/hospital/profile" element={<ProfilePage />} />
      </Route>

      {/* Fire routes */}
      <Route element={<PrivateRoute roles={['fire']}><DashboardLayout /></PrivateRoute>}>
        <Route path="/fire/dashboard" element={<FireDashboard />} />
        <Route path="/fire/interventions" element={<FireDashboard />} />
        <Route path="/fire/profile" element={<ProfilePage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
      </motion.div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AlertProvider>
          <BroadcastProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 12,
                boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                padding: '12px 16px',
              },
              success: { style: { background: '#f0fff4', color: '#2f855a', border: '1px solid #c6f6d5' } },
              error: { style: { background: '#fff5f5', color: '#c53030', border: '1px solid #feb2b2' } },
            }}
          />
          </BroadcastProvider>
        </AlertProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
