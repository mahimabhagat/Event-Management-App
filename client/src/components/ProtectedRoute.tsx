import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { Role } from '../types';
import { ErrorState, Loading } from './common';

// This only controls what's rendered - the API does the real permission checks.
export default function ProtectedRoute({ role }: { role: Role }) {
  const { user, isRestoringSession } = useAuth();
  const location = useLocation();

  if (isRestoringSession) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <ErrorState message={`This page is for ${role}s only.`} />;

  return <Outlet />;
}
