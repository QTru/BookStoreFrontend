import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { selectIsLoggedIn } from '../authSlice';

/** "/login?redirect=/cart": the login page sends the user back there afterwards. */
export const loginPath = (redirectTo: string) => `/login?redirect=${encodeURIComponent(redirectTo)}`;

/**
 * For buttons that need an account (Buy now, Checkout, Wishlist, Write a review):
 * `if (!requireAuth()) return;` sends guests to the login page and returns false.
 * By default they come back to the current page; pass another path (e.g. "/cart") to change that.
 */
export function useRequireAuth() {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(
    (redirectTo?: string) => {
      if (isLoggedIn) return true;
      navigate(loginPath(redirectTo ?? `${location.pathname}${location.search}`));
      return false;
    },
    [isLoggedIn, navigate, location.pathname, location.search],
  );
}
