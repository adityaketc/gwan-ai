import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout';
import { Onboarding, Home, Goals, Chat, Insights, Settings, Community } from './pages';
import { useUserStore } from './stores/userStore';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useUserStore((state) => state.user);

  if (!user || !user.onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

function App() {
  const user = useUserStore((state) => state.user);

  return (
    <BrowserRouter>
      <Routes>
        {/* Onboarding - accessible when not logged in */}
        <Route
          path="/onboarding"
          element={
            user?.onboardingComplete ? (
              <Navigate to="/" replace />
            ) : (
              <Onboarding />
            )
          }
        />

        {/* Main app routes - protected */}
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Home />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/community" element={<Community />} />
        </Route>

        {/* Full-screen routes without bottom nav */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Default redirect */}
        <Route
          path="*"
          element={
            <Navigate to={user?.onboardingComplete ? '/' : '/onboarding'} replace />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
