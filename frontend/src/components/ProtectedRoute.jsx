import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false, managerOrAdmin = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container section-pad">
        <div className="skeleton" style={{ height: 240, borderRadius: 16 }} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (adminOnly && !user.is_admin) {
    return <Navigate to={user.role === 'restaurant_manager' ? '/manager' : '/'} replace />;
  }

  if (managerOrAdmin && !user.is_admin && user.role !== 'restaurant_manager') {
    return <Navigate to="/" replace />;
  }

  return children;
}
