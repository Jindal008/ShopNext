import { createSlice } from '@reduxjs/toolkit';

const getItemId = (item) => item?._id || item?.id;

const loadCartFromStorage = () => {
  try {
    const savedCart = localStorage.getItem('cartItems');
    const parsedCart = savedCart ? JSON.parse(savedCart) : [];
    return Array.isArray(parsedCart) ? parsedCart.filter((item) => (item?.quantity || 0) > 0) : [];
  } catch (error) {
    console.error('Failed to load cart from localStorage:', error);
    return [];
  }
};

const initialState = {
  items: loadCartFromStorage(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const itemId = getItemId(action.payload);
      const existingItem = state.items.find((item) => getItemId(item) === itemId);

      if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 0) + 1;
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }

      state.items = state.items.filter((item) => (item.quantity || 0) > 0);
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },

    decreaseQuantity: (state, action) => {
      const itemId = action.payload;
      state.items = state.items
        .map((item) => {
          if (getItemId(item) === itemId) {
            const nextQuantity = (item.quantity || 1) - 1;
            return nextQuantity > 0 ? { ...item, quantity: nextQuantity } : null;
          }
          return item;
        })
        .filter(Boolean);

      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => getItemId(item) !== action.payload);
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },

    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('cartItems');
    },
  },
});

export const { addToCart, decreaseQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
