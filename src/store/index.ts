import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from '@/services/baseApi';
import { applyVoucher, cartReducer, removeVoucher, replaceCart } from '@/features/cart/cartSlice';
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
import { toastReducer } from './slices/toastSlice';

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    cart: cartReducer,
    toast: toastReducer,
    auth: authReducer,
  },
  // The cart survives reloads: Redux is the live copy, localStorage the saved one.
  // The session too (token checked for expiry on load).
  preloadedState: { cart: { lines: loadCart(), voucherCode: loadVoucher() }, auth: loadAuth() },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
});

// Enables refetchOnFocus / refetchOnReconnect.
setupListeners(store.dispatch);

// Save the cart whenever it changes (Immer gives a new array only on change).
let saved = store.getState().cart;
let savedAuth = store.getState().auth;
store.subscribe(() => {
  const { cart, auth } = store.getState();
  if (cart.lines !== saved.lines) saveCart(cart.lines);
  if (cart.voucherCode !== saved.voucherCode) saveVoucher(cart.voucherCode);
  if (auth !== savedAuth) saveAuth(auth);
  saved = cart;
  savedAuth = auth;
});

// Another tab changed the cart: take its version. ("storage" never fires in the tab that wrote.)
window.addEventListener('storage', (event) => {
  if (event.key === CART_STORAGE_KEY) store.dispatch(replaceCart(loadCart(event.newValue)));
  if (event.key === VOUCHER_STORAGE_KEY) {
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
