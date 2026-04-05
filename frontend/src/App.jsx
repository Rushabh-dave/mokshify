import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import PanditDashboard from './pages/pandit/PanditDashboard';
import PanditEvents from './pages/pandit/PanditEvents';
import PanditOrders from './pages/pandit/PanditOrders';
import PanditManageVideos from './pages/pandit/PanditManageVideos';
import UserDashboard from './pages/user/UserDashboard';
import UserOrders from './pages/user/UserOrders';
import UserEventDetail from './pages/user/UserEventDetail';
import ProfilePage from './pages/shared/ProfilePage';
import PujaChatbot from './components/ui/PujaChatbot';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'pandit' ? '/pandit/dashboard' : '/user/dashboard'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-center" reverseOrder={false} />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Pandit Routes */}
          <Route
            path="/pandit"
            element={
              <ProtectedRoute requiredRole="pandit">
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<PanditDashboard />} />
            <Route path="events" element={<PanditEvents />} />
            <Route path="events/:eventId/videos" element={<PanditManageVideos />} />
            <Route path="orders" element={<PanditOrders />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* User Routes */}
          <Route
            path="/user"
            element={
              <ProtectedRoute requiredRole="user">
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="orders" element={<UserOrders />} />
            <Route path="orders/:orderId" element={<UserEventDetail />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Root */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <PujaChatbot />
    </AuthProvider>
  );
}
