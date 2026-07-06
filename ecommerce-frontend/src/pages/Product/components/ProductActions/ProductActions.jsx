import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Zap, Truck, RefreshCcw, Banknote, ShieldCheck } from 'lucide-react';
import { Button } from '../../../../components/ui';
import { ProductQuantity } from '../../../../components/product';
import { useCart } from '../../../../contexts/CartContext';
import { useWishlist } from '../../../../contexts/WishlistContext';
import { ROUTES } from '../../../../constants/routes';
import styles from './ProductActions.module.scss';

export const ProductActions = ({ product, selectedColor, selectedSize, quantity, setQuantity }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const navigate = useNavigate();

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity, selectedColor, selectedSize);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity, selectedColor, selectedSize);
    navigate(ROUTES.CART);
  };

  const wishlisted = product ? isWishlisted(product.id || product._id) : false;

  return (
    <div className={styles.actionsContainer}>
      <div className={styles.topRow}>
        <ProductQuantity 
          initialValue={quantity} 
          min={1} 
          max={10}
          onChange={setQuantity}
          className={styles.quantity}
        />
        <Button 
          className={styles.addToCart} 
          variant="primary" 
          size="lg"
          onClick={handleAddToCart}
        >
          <ShoppingCart size={20} />
          Add to Cart
        </Button>
      </div>
      
      <div className={styles.bottomRow}>
        <Button 
          className={styles.buyNow} 
          variant="secondary" 
          size="lg"
          onClick={handleBuyNow}
        >
          <Zap size={20} />
          Buy Now
        </Button>
        <Button 
          className={styles.wishlist} 
          variant={wishlisted ? "primary" : "outline"} 
          size="lg"
          onClick={() => toggleWishlist(product)}
        >
          <Heart size={20} fill={wishlisted ? "currentColor" : "none"} />
          {wishlisted ? 'Wishlisted' : 'Wishlist'}
        </Button>
      </div>

      <div className={styles.trustSection}>
        <div className={styles.trustItem}>
          <Truck size={18} />
          <span>Free Shipping</span>
        </div>
        <div className={styles.trustItem}>
          <RefreshCcw size={18} />
          <span>7-Day Returns</span>
        </div>
        <div className={styles.trustItem}>
          <Banknote size={18} />
          <span>Cash on Delivery</span>
        </div>
        <div className={styles.trustItem}>
          <ShieldCheck size={18} />
          <span>Secure Payment</span>
        </div>
      </div>
    </div>
  );
};
