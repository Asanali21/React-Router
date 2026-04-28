import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, hasRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div className="page-container">
        <h2 className="page-title">Access Denied</h2>
        <p className="page-text">Сізде бұл бөлімге кіру үшін рұқсат жоқ.</p>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
