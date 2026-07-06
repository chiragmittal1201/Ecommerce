/**
 * CartContext — Single source of truth for cart state.
 *
 * Strategy:
 *  - Authenticated users  → backend cart (fetched on login / app startup)
 *  - Guest users          → localStorage cart
 *  - Login event         → merge guest cart into backend, then clear localStorage
 *
 * Backend limitation: No dedicated "merge" endpoint exists.
 * Merge is implemented by iterating the guest cart and calling addToCart
 * for each item. If merge fails for an item, it is silently skipped.
 *
 * Cart totals (subtotal, itemCount) come directly from the backend.
 * Temporary frontend shipping calculation is isolated in checkoutSummary.js
 * and can be replaced by a single API call when the backend exposes it.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

// ─── localStorage guest cart helpers ─────────────────────────────────────────

const GUEST_CART_KEY = 'guestCart';

const loadGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveGuestCart = (items) => {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch { /* storage full — silently ignore */ }
};

const clearGuestCart = () => {
  localStorage.removeItem(GUEST_CART_KEY);
};

// ─── Context ──────────────────────────────────────────────────────────────────

export const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

// ─── Provider ─────────────────────────────────────────────────────────────────

export const CartProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();

  // cartItems is always the source-of-truth array rendered in UI
  const [cartItems, setCartItems]     = useState([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [cartLoading, setCartLoading] = useState(false);
  // Track which item IDs are currently awaiting a quantity-update request
  // so we can prevent duplicate requests while one is in-flight
  const pendingUpdates = useRef(new Set());

  // Toast state
  const [toastConfig, setToastConfig] = useState({
    isOpen: false,
    message: '',
    actionText: '',
    actionLink: '/cart',
  });

  const showToast = useCallback((message, type = 'default') => {
    const actionText = type === 'default' ? 'View Cart' : '';
    setToastConfig({ isOpen: true, message, actionText, actionLink: '/cart' });
  }, []);

  const closeToast = useCallback(() => {
    setToastConfig(prev => ({ ...prev, isOpen: false }));
  }, []);

  // ── Apply backend cart to state ──────────────────────────────────────────
  const applyBackendCart = useCallback((backendCart) => {
    if (!backendCart) return;
    setCartItems(backendCart.items ?? []);
    setCartSubtotal(backendCart.subtotal ?? 0);
    setCartItemCount(backendCart.itemCount ?? 0);
  }, []);

  // ── Apply guest cart to state ────────────────────────────────────────────
  const applyGuestCart = useCallback((items) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const count    = items.reduce((s, i) => s + i.quantity, 0);
    setCartItems(items);
    setCartSubtotal(subtotal);
    setCartItemCount(count);
  }, []);

  // ── Fetch backend cart ───────────────────────────────────────────────────
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setCartLoading(true);
      const backendCart = await cartService.getCart();
      applyBackendCart(backendCart);
    } catch (err) {
      console.error('[CartContext] fetchCart failed:', err);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, applyBackendCart]);

  // ── Merge guest cart into backend then clear localStorage ────────────────
  const mergeGuestCart = useCallback(async (guestItems) => {
    if (!guestItems.length) return;
    for (const item of guestItems) {
      const productId = item.product?.id || item.product?._id || item.productId;
      if (!productId) continue;
      try {
        await cartService.addToCart(productId, item.quantity, item.selectedColor, item.selectedSize);
      } catch {
        // merge failure for this item — silently skip
      }
    }
    clearGuestCart();
    // Re-fetch the merged cart from backend
    const merged = await cartService.getCart();
    applyBackendCart(merged);
  }, [applyBackendCart]);

  // ── Auth state change: boot cart ─────────────────────────────────────────
  useEffect(() => {
    if (isAuthenticated) {
      // User just logged in — check for guest cart
      const guestItems = loadGuestCart();
      if (guestItems.length > 0) {
        mergeGuestCart(guestItems);
      } else {
        fetchCart();
      }
    } else {
      // Logged out — switch to guest cart
      const guestItems = loadGuestCart();
      applyGuestCart(guestItems);
    }
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps
  // Note: fetchCart / mergeGuestCart / applyGuestCart are stable refs from useCallback

  // ─────────────────────────────────────────────────────────────────────────
  // ACTIONS
  // ─────────────────────────────────────────────────────────────────────────

  // ── Add to cart ──────────────────────────────────────────────────────────
  const addToCart = useCallback(async (product, quantity = 1, selectedColor = null, selectedSize = null) => {
    const productId = product?.id || product?._id;
    if (!productId) return;

    if (isAuthenticated) {
      // Optimistic: snapshot current state for rollback
      const snapshot = { items: cartItems, subtotal: cartSubtotal, itemCount: cartItemCount };
      try {
        const updatedCart = await cartService.addToCart(productId, quantity, selectedColor, selectedSize);
        applyBackendCart(updatedCart);
        showToast(`Added "${product.name}" to your cart`);
      } catch (err) {
        // Rollback
        setCartItems(snapshot.items);
        setCartSubtotal(snapshot.subtotal);
        setCartItemCount(snapshot.itemCount);
        showToast(err.message || 'Failed to add item to cart', 'error');
      }
    } else {
      // Guest: update localStorage
      const guestItems = loadGuestCart();
      const existing = guestItems.find(i =>
        (i.product?.id || i.product?._id || i.productId) === productId &&
        (i.selectedColor || null) === (selectedColor || null) &&
        (i.selectedSize || null) === (selectedSize || null)
      );
      if (existing) {
        existing.quantity += quantity;
      } else {
        guestItems.push({
          cartItemId: `guest_${Date.now()}`,
          productId,
          product: { ...product },
          quantity,
          price: product.price ?? 0,
          selectedColor,
          selectedSize,
        });
      }
      saveGuestCart(guestItems);
      applyGuestCart(guestItems);
      showToast(`Added "${product.name}" to your cart`);
    }
  }, [isAuthenticated, cartItems, cartSubtotal, cartItemCount, applyBackendCart, applyGuestCart, showToast]);

  // ── Update quantity ──────────────────────────────────────────────────────
  const updateQuantity = useCallback(async (cartItemId, quantity) => {
    if (quantity < 1) return;

    if (isAuthenticated) {
      // Prevent duplicate in-flight requests for the same item
      if (pendingUpdates.current.has(cartItemId)) return;
      pendingUpdates.current.add(cartItemId);

      // Optimistic update
      const snapshot = { items: cartItems, subtotal: cartSubtotal, itemCount: cartItemCount };
      setCartItems(prev => prev.map(i =>
        i.cartItemId === cartItemId ? { ...i, quantity } : i
      ));
      // Recalculate totals optimistically
      setCartSubtotal(prev => {
        const item = cartItems.find(i => i.cartItemId === cartItemId);
        if (!item) return prev;
        return prev - item.price * item.quantity + item.price * quantity;
      });
      setCartItemCount(prev => {
        const item = cartItems.find(i => i.cartItemId === cartItemId);
        if (!item) return prev;
        return prev - item.quantity + quantity;
      });

      try {
        const updatedCart = await cartService.updateCartItem(cartItemId, quantity);
        applyBackendCart(updatedCart);
      } catch (err) {
        // Rollback
        setCartItems(snapshot.items);
        setCartSubtotal(snapshot.subtotal);
        setCartItemCount(snapshot.itemCount);
        showToast(err.message || 'Failed to update quantity', 'error');
      } finally {
        pendingUpdates.current.delete(cartItemId);
      }
    } else {
      const guestItems = loadGuestCart();
      const item = guestItems.find(i => i.cartItemId === cartItemId);
      if (item) {
        item.quantity = quantity;
        saveGuestCart(guestItems);
        applyGuestCart(guestItems);
      }
    }
  }, [isAuthenticated, cartItems, cartSubtotal, cartItemCount, applyBackendCart, applyGuestCart, showToast]);

  // ── Remove item ──────────────────────────────────────────────────────────
  const removeItem = useCallback(async (cartItemId) => {
    if (isAuthenticated) {
      // Optimistic remove
      const snapshot = { items: cartItems, subtotal: cartSubtotal, itemCount: cartItemCount };
      setCartItems(prev => prev.filter(i => i.cartItemId !== cartItemId));
      try {
        const updatedCart = await cartService.removeCartItem(cartItemId);
        applyBackendCart(updatedCart);
        showToast('Item removed from cart', 'success');
      } catch (err) {
        setCartItems(snapshot.items);
        setCartSubtotal(snapshot.subtotal);
        setCartItemCount(snapshot.itemCount);
        showToast(err.message || 'Failed to remove item', 'error');
      }
    } else {
      const guestItems = loadGuestCart().filter(i => i.cartItemId !== cartItemId);
      saveGuestCart(guestItems);
      applyGuestCart(guestItems);
      showToast('Item removed from cart', 'success');
    }
  }, [isAuthenticated, cartItems, cartSubtotal, cartItemCount, applyBackendCart, applyGuestCart, showToast]);

  // ── Clear cart ───────────────────────────────────────────────────────────
  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        const updatedCart = await cartService.clearCart();
        applyBackendCart(updatedCart);
      } catch (err) {
        showToast(err.message || 'Failed to clear cart', 'error');
      }
    } else {
      clearGuestCart();
      applyGuestCart([]);
    }
  }, [isAuthenticated, applyBackendCart, applyGuestCart, showToast]);

  return (
    <CartContext.Provider value={{
      cartItems,
      cartSubtotal,
      cartItemCount,
      cartLoading,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      fetchCart,
      showToast,
      toastConfig,
      closeToast,
    }}>
      {children}
    </CartContext.Provider>
  );
};
