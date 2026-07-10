import React from 'react';
import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../../constants/routes';
import { ProductQuantity, ProductPrice } from '../../../../components/product';
import styles from './CartItem.module.scss';

/**
 * CartItem — Renders one line in the cart.
 *
 * Item shape (from transformCart):
 *   cartItemId      — MongoDB subdocument _id (used for API calls + keys)
 *   quantity        — current quantity
 *   price           — priceSnapshot from backend (price at time of adding)
 *   product.id      — product MongoDB _id
 *   product.name    — product name
 *   product.image   — may be null (cart populate doesn't include images)
 *   product.price   — current live price (may differ from priceSnapshot)
 *   product.stock   — used as max quantity
 */
export const CartItem = ({ item, updateQuantity, removeItem }) => {
  const { product, quantity, price, cartItemId } = item;

  // Gracefully handle missing product (shouldn't happen, but just in case)
  if (!product) return null;

  const productUrl = ROUTES.PRODUCT.replace(':id', product.id || product._id);
  // Cap quantity stepper at actual stock (default 99 if unknown)
  const maxQty = product.stock > 0 ? product.stock : 99;

  const handleQuantityChange = (newQty) => {
    if (newQty === quantity) return;
    updateQuantity(cartItemId, newQty);
  };

  return (
    <div className={styles.cartItem}>
      {/* Product image — may be missing from cart populate projection */}
      <div className={styles.imageContainer}>
        <Link to={productUrl}>
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className={styles.image}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          ) : (
            <div
              className={styles.image}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--bg-secondary)',
                color: 'var(--text-tertiary)',
                fontSize: '0.7rem',
              }}
            >
              No image
            </div>
          )}
        </Link>
      </div>

      <div className={styles.details}>
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            {product.category && (
              <span className={`body-sm color-text-secondary ${styles.brand}`}>
                {product.category}
              </span>
            )}
            <Link to={productUrl} className={styles.titleLink}>
              <h3 className={`heading-sm ${styles.title}`}>{product.name}</h3>
            </Link>
          </div>
          {/* Show locked priceSnapshot (what user will pay) */}
          <div className={styles.priceWrapDesktop}>
            <ProductPrice price={price} />
          </div>
        </div>

        <div className={styles.variants}>
          {item.selectedColor && (
            <span className="body-sm color-text-secondary">Color: {item.selectedColor}</span>
          )}
          {item.selectedColor && item.selectedSize && (
            <span className="body-sm color-text-secondary" style={{ margin: '0 8px' }}>|</span>
          )}
          {item.selectedSize && (
            <span className="body-sm color-text-secondary">Size: {item.selectedSize}</span>
          )}
        </div>

        <div className={styles.actions}>
          <div className={styles.quantityWrap}>
            <ProductQuantity
              value={quantity}          /* controlled — syncs after backend update/rollback */
              min={1}
              max={maxQty}
              onChange={handleQuantityChange}
              onRemove={() => removeItem(cartItemId)}
            />
          </div>

          <div className={styles.priceWrapMobile}>
            <ProductPrice price={price} />
          </div>

          <div className={styles.actionButtons}>
            {/* TODO: "Move to Wishlist" — implement during Wishlist integration */}
            <button
              className={styles.actionBtn}
              aria-label="Remove item"
              onClick={() => removeItem(cartItemId)}
            >
              <Trash2 size={18} />
              <span className={styles.actionText}>Remove</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
