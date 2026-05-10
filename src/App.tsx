import { Routes, Route, Navigate } from 'react-router';
import { AppProvider, useApp } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import AdminDashboard from '@/pages/AdminDashboard';
import Residents from '@/pages/Residents';
import Dues from '@/pages/Dues';
import Announcements from '@/pages/Announcements';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';
import ResidentDashboard from '@/pages/ResidentDashboard';
import ResidentDues from '@/pages/ResidentDues';

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin } = useApp();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function ResidentRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin } = useApp();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminRoute><Layout><AdminDashboard /></Layout></AdminRoute>} />
      <Route path="/admin/residents" element={<AdminRoute><Layout><Residents /></Layout></AdminRoute>} />
      <Route path="/admin/dues" element={<AdminRoute><Layout><Dues /></Layout></AdminRoute>} />
      <Route path="/admin/announcements" element={<AdminRoute><Layout><Announcements /></Layout></AdminRoute>} />
      <Route path="/admin/reports" element={<AdminRoute><Layout><Reports /></Layout></AdminRoute>} />
      <Route path="/admin/settings" element={<AdminRoute><Layout><Settings /></Layout></AdminRoute>} />

      {/* Resident Routes */}
      <Route path="/dashboard" element={<ResidentRoute><Layout><ResidentDashboard /></Layout></ResidentRoute>} />
      <Route path="/dashboard/dues" element={<ResidentRoute><Layout><ResidentDues /></Layout></ResidentRoute>} />
      <Route path="/dashboard/announcements" element={<ResidentRoute><Layout><Announcements /></Layout></ResidentRoute>} />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
