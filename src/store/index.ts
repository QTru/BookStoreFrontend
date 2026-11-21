import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from '@/services/baseApi';
import { applyVoucher, cartReducer, removeVoucher, replaceCart, type CartState } from '@/features/cart/cartSlice';
import { accountCartRequested, cartSyncMiddleware, refreshCartOnFocus } from '@/features/cart/cartSync';
import {
  CART_STORAGE_KEY,
  VOUCHER_STORAGE_KEY,
  loadCart,
  loadVoucher,
  saveCart,
  saveVoucher,
} from '@/features/cart/cartStorage';
import { authReducer, loggedIn, logout } from '@/features/auth/authSlice';
import { AUTH_STORAGE_KEY, loadAuth, parseSession, saveAuth } from '@/features/auth/authStorage';
import { configureTracker } from '@/features/tracking';
import { toastReducer } from './slices/toastSlice';

const auth = loadAuth();
// One place owns the cart: localStorage for guests, the server once signed in (loaded below).
const cart: CartState = auth.token
  ? { lines: [], voucherCode: null, status: 'loading', mergePrompt: null }
  : { lines: loadCart(), voucherCode: loadVoucher(), status: 'ready', mergePrompt: null };

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    cart: cartReducer,
    toast: toastReducer,
    auth: authReducer,
  },
  // The guest cart survives reloads: Redux is the live copy, localStorage the saved one.
  // The session too (token checked for expiry on load).
  preloadedState: { cart, auth },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(cartSyncMiddleware.middleware).concat(baseApi.middleware),
});

// Enables refetchOnFocus / refetchOnReconnect.
setupListeners(store.dispatch);

// The behaviour tracker sends the token of whoever is signed in; admins are not tracked.
configureTracker(() => {
  const { token, user } = store.getState().auth;
  return { token, isAdmin: user?.role === 'ADMIN' };
});

// Save the guest cart whenever it changes (Immer gives a new array only on change). Signed in, the
// cart lives on the server (features/cart/cartSync.ts) and localStorage is left alone.
let saved = store.getState().cart;
let savedAuth = store.getState().auth;
store.subscribe(() => {
  const { cart, auth } = store.getState();
  if (!auth.token && cart.lines !== saved.lines) saveCart(cart.lines);
  if (!auth.token && cart.voucherCode !== saved.voucherCode) saveVoucher(cart.voucherCode);
  if (auth !== savedAuth) saveAuth(auth);
  saved = cart;
  savedAuth = auth;
});

// Another tab changed the guest cart: take its version. ("storage" never fires in the tab that wrote.)
window.addEventListener('storage', (event) => {
  const guest = !store.getState().auth.token;
  if (guest && event.key === CART_STORAGE_KEY) store.dispatch(replaceCart(loadCart(event.newValue)));
  if (guest && event.key === VOUCHER_STORAGE_KEY) {
    const code = loadVoucher(event.newValue);
    store.dispatch(code ? applyVoucher(code) : removeVoucher());
  }
  // Remembered sessions are shared: logging in or out in one tab does the same in the others.
  if (event.key === AUTH_STORAGE_KEY && event.storageArea === localStorage) {
    const session = parseSession(event.newValue, true);
    if (session?.token && session.expiresAt && session.user) {
      store.dispatch(
        loggedIn({ token: session.token, expiresAt: session.expiresAt, user: session.user, remember: true }),
      );
    } else {
      store.dispatch(logout());
    }
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// A restored session: load the account's cart (and hand over any guest cart left in this browser).
if (auth.token) store.dispatch(accountCartRequested());
refreshCartOnFocus(store);
