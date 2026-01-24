import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export const ProtectedRoute = () => {
  // 1. Check the active Store memory
  const token = useAuthStore((state) => state.token);
  const location = useLocation();

  // 2. PRIMARY CHECK: If memory has token, allow access
  if (token) {
    return <Outlet />;
  }

  // 3. FALLBACK CHECK: Check LocalStorage on disk
  // This is the CRITICAL FIX for the "Login Loop".
  // It allows the app to load while the Store is still waking up.
  const storage = localStorage.getItem('chimera-auth');
  if (storage) {
    try {
      const parsed = JSON.parse(storage);
      // If the token exists in the saved file, let the user in!
      if (parsed?.state?.token) {
        return <Outlet />;
      }
    } catch (e) {
      // Ignore errors
    }
  }

  // 4. Only if BOTH are missing, redirect to login
  return <Navigate to="/login" state={{ from: location }} replace />;
};

export default ProtectedRoute;
