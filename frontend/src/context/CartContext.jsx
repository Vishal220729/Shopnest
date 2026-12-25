import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from './AuthContext';
import { useLocationCity } from './LocationContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  product_items: [],
  product_subtotal: 0,
  product_delivery_fee: 0,
  restaurant_groups: [],
  count: 0,
  subtotal: 0,
  delivery_fee: 0,
  free_delivery_threshold: 499,
  total: 0,
  order_count_preview: 0,
};

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { locationQueryParams } = useLocationCity();
  const [cart, setCart] = useState(EMPTY_CART);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const cityQuery = `?${locationQueryParams.toString()}`;

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    try {
      const data = await apiFetch(`/cart/${cityQuery}`);
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    }
  }, [user, cityQuery]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (item_type, item_id, quantity = 1, label = 'Item') => {
    if (!user) {
      showToast('Please sign in to add items to your cart.', 'error');
      return false;
    }
    setBusy(true);
    try {
      const data = await apiFetch(`/cart/${cityQuery}`, {
        method: 'POST',
        body: { item_type, item_id, quantity },
      });
      setCart(data);
      showToast(`${label} added to cart`, 'success');
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const updateQty = async (cartItemId, quantity) => {
    setBusy(true);
    try {
      const data = await apiFetch(`/cart/${cartItemId}/${cityQuery}`, {
        method: 'PATCH',
        body: { quantity },
      });
      setCart(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const removeItem = async (cartItemId) => {
    setBusy(true);
    try {
      const data = await apiFetch(`/cart/${cartItemId}/${cityQuery}`, { method: 'DELETE' });
      setCart(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const clearCart = async () => {
    setBusy(true);
    try {
      const data = await apiFetch(`/cart/${cityQuery}`, { method: 'DELETE' });
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setBusy(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        drawerOpen,
        setDrawerOpen,
        busy,
        toast,
        showToast,
        fetchCart,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
