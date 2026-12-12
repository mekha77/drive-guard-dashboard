import { Navigate, useLocation } from 'react-router-dom';

// Any dashboard page behind this redirects to /login when there is no token.
export default function RequireAuth({ children }) {
  const location = useLocation();
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
