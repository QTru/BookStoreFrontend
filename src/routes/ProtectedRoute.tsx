import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { selectIsLoggedIn, selectLoggedOutByUser } from '@/features/auth/authSlice';
import { loginPath } from '@/features/auth/hooks/useRequireAuth';

/** Pages for signed-in users (customers and admins); guests go to login and come back after. */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const loggedOutByUser = useAppSelector(selectLoggedOutByUser);
  const location = useLocation();

  // Just pressed "Log out" on this page: leave it, rather than asking to log in again.
  if (!isLoggedIn && loggedOutByUser) return <Navigate to="/" replace />;
  if (!isLoggedIn) return <Navigate to={loginPath(`${location.pathname}${location.search}`)} replace />;
  return children;
}
