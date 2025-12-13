import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

// Redirect to the onboarding choice page
// This maintains backward compatibility with existing routes
export default function Onboarding() {
  return <Navigate to="/onboarding" replace />;
}
