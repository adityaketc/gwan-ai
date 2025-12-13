import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useUserStore } from '../stores/userStore';
import Gwan from '../components/mascot/Gwan';

export default function AuthCallback() {
  const navigate = useNavigate();
  const setUser = useUserStore((state) => state.setUser);
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Prevent double processing in StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      try {
        // Extract session_id from URL fragment
        const hash = window.location.hash;
        const params = new URLSearchParams(hash.substring(1));
        const sessionId = params.get('session_id');

        if (!sessionId) {
          console.error('No session_id in URL');
          navigate('/login');
          return;
        }

        // Exchange session_id for user data
        const response = await authAPI.createSession(sessionId);
        
        // Store user in Zustand
        setUser(response.user);

        // Clear the URL hash
        window.history.replaceState(null, '', window.location.pathname);

        // Navigate based on onboarding status
        if (response.user.onboardingComplete) {
          // Returning user - go straight to home
          navigate('/', { state: { user: response.user }, replace: true });
        } else {
          // New user - go to onboarding
          navigate('/onboarding', { state: { user: response.user }, replace: true });
        }
      } catch (error) {
        console.error('Auth error:', error);
        navigate('/login');
      }
    };

    processAuth();
  }, [navigate, setUser]);

  return (
    <div className="min-h-screen bg-app-primary flex items-center justify-center">
      <div className="text-center">
        <Gwan state="thinking" size="lg" />
        <p className="text-neutral-600 mt-4">Setting up your account...</p>
      </div>
    </div>
  );
}
