import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistService } from '../services/wishlistService';
import { useAuth } from './AuthContext';

export const WishlistContext = createContext();

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
};

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Toast state
  const [toastConfig, setToastConfig] = useState({
    isOpen: false,
    message: '',
    actionText: '',
    actionLink: '/account/wishlist',
  });

  const showToast = useCallback((message, type = 'default') => {
    const actionText = type === 'default' ? 'View Wishlist' : '';
    setToastConfig({ isOpen: true, message, actionText, actionLink: '/account/wishlist' });
  }, []);

  const closeToast = useCallback(() => {
    setToastConfig(prev => ({ ...prev, isOpen: false }));
  }, []);

  const applyBackendWishlist = useCallback((wishlistData) => {
    if (!wishlistData) return;
    const items = wishlistData.items || [];
    setWishlistItems(items);
    setWishlistCount(items.length);
  }, []);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      setError(null);
      const wishlist = await wishlistService.getWishlist();
      applyBackendWishlist(wishlist);
    } catch (err) {
      setError(err.message || 'Failed to fetch wishlist');
      console.error('[WishlistContext] fetchWishlist failed:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, applyBackendWishlist]);

  // Auth state change: boot wishlist
  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlist();
    } else {
      setWishlistItems([]);
      setWishlistCount(0);
    }
  }, [isAuthenticated, fetchWishlist]);

  const isWishlisted = useCallback((productId) => {
    if (!productId) return false;
    return wishlistItems.some(item => (item.product?.id || item.product?._id || item.product) === productId);
  }, [wishlistItems]);

  const toggleWishlist = useCallback(async (product) => {
    if (!isAuthenticated) {
      showToast('Please log in to add items to your wishlist', 'error');
      return;
    }

    const productId = product?.id || product?._id;
    if (!productId) return;

    const currentlyWishlisted = isWishlisted(productId);
    const snapshot = { items: wishlistItems, count: wishlistCount };

    // Optimistic Update
    if (currentlyWishlisted) {
      setWishlistItems(prev => prev.filter(item => (item.product?.id || item.product?._id || item.product) !== productId));
      setWishlistCount(prev => prev - 1);
    } else {
      // Add a synthetic item for immediate UI response
      setWishlistItems(prev => [...prev, { product: { ...product } }]);
      setWishlistCount(prev => prev + 1);
    }

    try {
      let updatedWishlist;
      if (currentlyWishlisted) {
        updatedWishlist = await wishlistService.removeFromWishlist(productId);
        showToast('Item removed from wishlist', 'success');
      } else {
        updatedWishlist = await wishlistService.addToWishlist(productId);
        showToast(`Added "${product.name || 'item'}" to wishlist`, 'success');
      }
      applyBackendWishlist(updatedWishlist);
    } catch (err) {
      // Rollback on failure
      setWishlistItems(snapshot.items);
      setWishlistCount(snapshot.count);
      showToast(err.message || 'Failed to update wishlist', 'error');
    }
  }, [isAuthenticated, isWishlisted, wishlistItems, wishlistCount, applyBackendWishlist, showToast]);

  return (
    <WishlistContext.Provider value={{
      wishlistItems,
      wishlistCount,
      loading,
      error,
      fetchWishlist,
      toggleWishlist,
      isWishlisted,
      showToast,
      toastConfig,
      closeToast
    }}>
      {children}
    </WishlistContext.Provider>
  );
};
