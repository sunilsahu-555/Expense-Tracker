import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

// Wraps routes that require an authenticated session. While the auth
// check (token validation) is in flight, render nothing to avoid a
// login-page flash for already-logged-in users.
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return children;
};

export default ProtectedRoute;
