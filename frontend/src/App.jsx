import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import EmployeesDashboard from './pages/dashboard/EmployeesDashboard';
import EmployeeProfilePage from './pages/dashboard/EmployeeProfilePage';
import ProjectsPage from './pages/dashboard/ProjectsPage';
import NotificationsPage from './pages/dashboard/NotificationsPage';
import CalendarPage from './pages/dashboard/CalendarPage';
import ActivitiesPage from './pages/dashboard/ActivitiesPage';
import LeaveRequestsPage from './pages/dashboard/LeaveRequestsPage';
import HRDashboard from './pages/hr/HRDashboard';
import AttendanceDashboard from './pages/attendance/AttendanceDashboard';
import EmployeeTrackerPage from './pages/dashboard/EmployeeTrackerPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import { loadCurrentUser } from './features/auth/authSlice';
import { getDefaultDashboardPath } from './utils/permissions';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, status, user } = useAuth();

  useEffect(() => {
    dispatch(loadCurrentUser());
  }, [dispatch]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="animate-pulse rounded-3xl border border-slate-800 bg-slate-900/90 px-8 py-6 text-center text-lg text-slate-300">
          Loading your workspace...
        </div>
      </div>
    );
  }

  const dashboardRedirect = isAuthenticated ? getDefaultDashboardPath(user?.role) : '/login';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Routes>
        <Route path="/" element={isAuthenticated ? <Navigate to={dashboardRedirect} /> : <LandingPage />} />
        <Route path="/login" element={isAuthenticated ? <Navigate to={dashboardRedirect} /> : <LoginPage />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to={dashboardRedirect} /> : <RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/tracker" element={<ProtectedRoute><EmployeeTrackerPage /></ProtectedRoute>} />
        <Route path="/dashboard/employees" element={<ProtectedRoute><EmployeesDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/employees/:id" element={<ProtectedRoute><EmployeeProfilePage /></ProtectedRoute>} />
        <Route path="/dashboard/projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
        <Route path="/dashboard/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/dashboard/calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
        <Route path="/dashboard/activities" element={<ProtectedRoute><ActivitiesPage /></ProtectedRoute>} />
        <Route path="/dashboard/leaves" element={<ProtectedRoute><LeaveRequestsPage /></ProtectedRoute>} />
        <Route path="/dashboard/hr" element={<ProtectedRoute roles={['Super Admin', 'Admin', 'HR']}><HRDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/attendance" element={<ProtectedRoute><AttendanceDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default App;
