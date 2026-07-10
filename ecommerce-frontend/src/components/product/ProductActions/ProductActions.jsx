import React from 'react';
import { Heart, Eye, ShoppingCart } from 'lucide-react';
import { Button } from '../../ui';
import styles from './ProductActions.module.scss';

export const ProductActions = ({
  onWishlist,
  onQuickView,
  onAddToCart,
  isWishlisted = false,
  className = ''
}) => {
  return (
    <div className={`${styles.actionsWrapper} ${className}`}>
      {onWishlist && (
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.wishlistBtn} ${isWishlisted ? styles.wishlisted : ''}`}
          onClick={onWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      )}

      {onQuickView && (
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.quickViewBtn}`}
          onClick={onQuickView}
          aria-label="Quick View"
        >
          <Eye size={20} />
        </button>
      )}

      {onAddToCart && (
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.cartBtn}`}
          onClick={onAddToCart}
          aria-label="Add to Cart"
        >
          <ShoppingCart size={20} />
        </button>
      )}
    </div>
  );
};
