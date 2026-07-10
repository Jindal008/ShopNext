import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cratslice';

const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
});

export default store;