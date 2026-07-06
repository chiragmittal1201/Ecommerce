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
        <Button
          variant={isWishlisted ? "primary" : "outline"}
          size="sm"
          className={`${styles.actionBtn} ${styles.wishlistBtn}`}
          onClick={onWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
        </Button>
      )}

      {onQuickView && (
        <Button
          variant="secondary"
          size="sm"
          className={`${styles.actionBtn} ${styles.quickViewBtn}`}
          onClick={onQuickView}
        >
          <Eye size={16} />
          <span className={styles.btnText}>Quick View</span>
        </Button>
      )}

      {onAddToCart && (
        <Button
          variant="primary"
          size="sm"
          className={`${styles.actionBtn} ${styles.cartBtn}`}
          onClick={onAddToCart}
        >
          <ShoppingCart size={16} />
          <span className={styles.btnText}>Add to Cart</span>
        </Button>
      )}
    </div>
  );
};
