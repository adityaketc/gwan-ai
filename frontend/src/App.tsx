import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppShell } from './components/layout';
import { Home, Goals, Chat, Vent, Insights, Settings, Community, Cohort } from './pages';
import OnboardingNew from './pages/OnboardingNew';
import Login from './pages/Login';
import AuthCallback from './pages/AuthCallback';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { useUserStore } from './stores/userStore';

function OnboardingRoute({ children }: { children: React.ReactNode }) {
  const user = useUserStore((state) => state.user);

  if (!user || !user.onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

function AppRouter() {
  const location = useLocation();
  
  // Check URL fragment for session_id synchronously during render
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />

      {/* Onboarding Route */}
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <OnboardingNew />
          </ProtectedRoute>
        }
      />

      {/* Main app routes - protected */}
      <Route
        element={
          <ProtectedRoute>
            <OnboardingRoute>
              <AppShell />
            </OnboardingRoute>
          </ProtectedRoute>
        }
      >
          <Route path="/" element={<Home />} />
          <Route path="/cohort" element={<Cohort />} />
          <Route path="/community" element={<Community />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/insights" element={<Insights />} />
        </Route>

      {/* Full-screen routes without bottom nav */}
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <OnboardingRoute>
              <Chat />
            </OnboardingRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vent"
        element={
          <ProtectedRoute>
            <OnboardingRoute>
              <Vent />
            </OnboardingRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <OnboardingRoute>
              <Settings />
            </OnboardingRoute>
          </ProtectedRoute>
        }
      />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;
