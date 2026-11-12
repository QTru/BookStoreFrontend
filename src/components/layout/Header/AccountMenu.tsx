import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, ChevronDown, Heart, LayoutDashboard, LogOut, Package, User, UserCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { logout, selectIsLoggedIn, selectUser } from '@/features/auth/authSlice';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]!.toUpperCase())
    .join('');

/** Header corner: Log in / Sign up for guests, an account menu once signed in. */
export default function AccountMenu() {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const user = useAppSelector(selectUser);
  const location = useLocation();
  const redirect = `${location.pathname}${location.search}`;

  if (!isLoggedIn || !user) {
    // Keep the current page so login brings the user back here (not from the auth pages themselves).
    const query = ['/login', '/register'].includes(location.pathname)
      ? ''
      : `?redirect=${encodeURIComponent(redirect)}`;
    return (
      <div className="flex items-center gap-3 text-sm font-semibold">
        <Link to={`/login${query}`} className="flex items-center gap-1.5 hover:text-accent">
          <User size={20} className="sm:hidden" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Log in</span>
        </Link>
        <Link
          to={`/register${query}`}
          className="hidden rounded-md border border-paper/40 px-3 py-1.5 transition-colors hover:border-accent hover:bg-accent sm:block"
        >
          Sign up
        </Link>
      </div>
    );
  }

  return <SignedInMenu name={user.fullName} email={user.email} isAdmin={user.role === 'ADMIN'} />;
}

function SignedInMenu({ name, email, isAdmin }: { name: string; email: string; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    // byUser: account-only pages then go home (ProtectedRoute) instead of to the login page.
    dispatch(logout({ byUser: true }));
    dispatch(showToast({ message: 'You have been logged out. Your cart is still here.' }));
  };

  const firstName = name.split(/\s+/).filter(Boolean).pop() ?? name;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-paper/10"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
          {initials(name)}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">{firstName}</span>
        <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-64 overflow-hidden rounded-lg bg-white text-charcoal shadow-xl ring-1 ring-charcoal/10"
        >
          <div className="border-b border-charcoal/10 px-4 py-3">
            <p className="flex items-center gap-2 font-semibold">
              <span className="truncate">{name}</span>
              {isAdmin && (
                <span className="rounded bg-forest px-1.5 py-0.5 text-[10px] font-bold uppercase text-paper">
                  Admin
                </span>
              )}
            </p>
            <p className="truncate text-xs text-charcoal/60">{email}</p>
          </div>
          {isAdmin && (
            <Link
              to="/admin"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 border-b border-charcoal/10 px-4 py-2.5 text-sm font-semibold text-forest hover:bg-forest/5"
            >
              <LayoutDashboard size={16} /> Admin dashboard
            </Link>
          )}
          <Link
            to="/account"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-forest/5"
          >
            <UserCircle size={16} /> My account
          </Link>
          <Link
            to="/account/orders"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-forest/5"
          >
            <Package size={16} /> My orders
          </Link>
          <Link
            to="/account/library"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-forest/5"
          >
            <BookOpen size={16} /> My library
          </Link>
          <Link
            to="/account/wishlist"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-forest/5"
          >
            <Heart size={16} /> My wishlist
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-forest/5"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
