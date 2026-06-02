import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { canAccessRoute, getDefaultDashboardPath } from '../../utils/permissions';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to={getDefaultDashboardPath(user?.role)} replace />;
  }

  if (!canAccessRoute(user?.role, location.pathname)) {
    return <Navigate to={getDefaultDashboardPath(user?.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
