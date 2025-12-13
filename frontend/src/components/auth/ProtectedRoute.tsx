import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useUserStore } from '../../stores/userStore';
import Gwan from '../mascot/Gwan';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(
    location.state?.user ? true : null
  );
  const setUser = useUserStore((state) => state.setUser);

  useEffect(() => {
    // If user data was passed from AuthCallback, skip auth check
    if (location.state?.user) {
      setUser(location.state.user);
      setIsAuthenticated(true);
      return;
    }

    // Check authentication with backend
    const checkAuth = async () => {
      try {
        const user = await authAPI.getMe();
        setUser(user);
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      }
    };

    checkAuth();
  }, [location.state, setUser]);

  // Loading state
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-app-primary flex items-center justify-center">
        <div className="text-center">
          <Gwan state="thinking" size="lg" />
          <p className="text-neutral-600 mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated - render children
  return <>{children}</>;
}
