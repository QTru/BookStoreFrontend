import type { AuthUser } from '@/types/auth.types';
import { signedOut, type AuthState } from './authSlice';

/**
 * The session lives in localStorage ("Remember me") or sessionStorage (gone when the tab closes).
 * Only one of the two holds it at a time.
 */
export const AUTH_STORAGE_KEY = 'bookstore.auth.v1';

interface SavedSession {
  token: string;
  expiresAt: string;
  user: AuthUser;
}

const isSession = (value: unknown): value is SavedSession => {
  const v = value as Partial<SavedSession> | null;
  return (
    typeof v?.token === 'string' &&
    typeof v.expiresAt === 'string' &&
    typeof v.user === 'object' &&
    v.user !== null &&
    typeof v.user.email === 'string'
  );
};

const notExpired = (expiresAt: string) => {
  const time = Date.parse(expiresAt);
  // A minute of margin so a token does not expire in the middle of a request.
  return Number.isFinite(time) && time - 60_000 > Date.now();
};

/** Parses a saved session; null when missing, malformed or expired. */
export function parseSession(raw: string | null, remember: boolean): AuthState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isSession(parsed) || !notExpired(parsed.expiresAt)) return null;
    return { token: parsed.token, expiresAt: parsed.expiresAt, user: parsed.user, remember, loggedOutByUser: false };
  } catch {
    return null;
  }
}

export function loadAuth(): AuthState {
  try {
    return (
      parseSession(localStorage.getItem(AUTH_STORAGE_KEY), true) ??
      parseSession(sessionStorage.getItem(AUTH_STORAGE_KEY), false) ??
      signedOut
    );
  } catch {
    return signedOut;
  }
}

export function saveAuth(state: AuthState) {
  try {
    if (!state.token || !state.expiresAt || !state.user) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }
    const session: SavedSession = { token: state.token, expiresAt: state.expiresAt, user: state.user };
    // Write the target first and never remove-then-rewrite localStorage: other tabs would see a
    // logout ("storage" event with no value) in between.
    const [target, other] = state.remember ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
    target.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    other.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Storage unavailable: the session lasts until the page is reloaded.
  }
}
