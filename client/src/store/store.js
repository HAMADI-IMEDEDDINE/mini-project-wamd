import { configureStore } from '@reduxjs/toolkit';
import authReducer, { forceLogout } from './authSlice.js';
import productsReducer from './productSlice.js';
import cartReducer from './cartSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    cart: cartReducer,
  },
});

// Listen for the custom event fired by the axios interceptor on 401
window.addEventListener('auth:logout', () => {
  store.dispatch(forceLogout());
});
