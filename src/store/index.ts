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
import { toastReducer } from './slices/toastSlice';

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    cart: cartReducer,
    toast: toastReducer,
  },
  // The cart survives reloads: Redux is the live copy, localStorage the saved one.
  preloadedState: { cart: { lines: loadCart(), voucherCode: loadVoucher() } },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
});

// Enables refetchOnFocus / refetchOnReconnect.
setupListeners(store.dispatch);

// Save the cart whenever it changes (Immer gives a new array only on change).
let saved = store.getState().cart;
store.subscribe(() => {
  const cart = store.getState().cart;
  if (cart.lines !== saved.lines) saveCart(cart.lines);
  if (cart.voucherCode !== saved.voucherCode) saveVoucher(cart.voucherCode);
  saved = cart;
});

// Another tab changed the cart: take its version. ("storage" never fires in the tab that wrote.)
window.addEventListener('storage', (event) => {
  if (event.key === CART_STORAGE_KEY) store.dispatch(replaceCart(loadCart(event.newValue)));
  if (event.key === VOUCHER_STORAGE_KEY) {
    const code = loadVoucher(event.newValue);
    store.dispatch(code ? applyVoucher(code) : removeVoucher());
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
