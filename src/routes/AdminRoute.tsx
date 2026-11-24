import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { selectIsLoggedIn, selectLoggedOutByUser, selectUser } from '@/features/auth/authSlice';
import { loginPath } from '@/features/auth/hooks/useRequireAuth';

/**
 * The back office: admins only. Guests go to login (and come back); signed-in customers see a
 * "no access" page. The server checks the role on every /api/admin request anyway.
 */
export default function AdminRoute({ children }: { children: ReactNode }) {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const loggedOutByUser = useAppSelector(selectLoggedOutByUser);
  const user = useAppSelector(selectUser);
  const location = useLocation();

  if (!isLoggedIn && loggedOutByUser) return <Navigate to="/" replace />;
  if (!isLoggedIn) return <Navigate to={loginPath(`${location.pathname}${location.search}`)} replace />;
  if (user?.role !== 'ADMIN') return <Forbidden />;
  return children;
}

function Forbidden() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="flex max-w-sm flex-col items-center gap-3 rounded-lg bg-white p-8 text-center ring-1 ring-charcoal/10">
        <ShieldAlert size={40} className="text-accent" />
        <h1 className="font-serif text-xl font-bold">You don&apos;t have access</h1>
        <p className="text-sm text-charcoal/60">This area is for store administrators only.</p>
        <Link
          to="/"
          className="mt-2 rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          Back to the store
        </Link>
      </div>
    </div>
  );
}
