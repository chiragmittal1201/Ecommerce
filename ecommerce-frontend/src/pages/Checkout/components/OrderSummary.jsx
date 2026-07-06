import React from 'react';
import { Button, Input } from '../../../components/ui';
import styles from '../Checkout.module.scss';
import { formatCurrency } from '../../../utils/currency';

export const OrderSummary = ({ summary, loading, onPlaceOrder }) => {
  if (!summary) return null;

  return (
    <div className={styles.summaryCard}>
      <h3 className="heading-lg">Order Summary ({summary.itemsCount} items)</h3>
      
      <div className={styles.summaryItems}>
        {summary.items.map((item, idx) => (
          <div key={`${item.id || item._id}-${idx}`} className={styles.summaryItem}>
            {item.product?.image ? (
              <img src={item.product.image} alt={item.product.name} className={styles.itemImage} />
            ) : (
              <div 
                className={styles.itemImage} 
                style={{ 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  fontSize: '0.6rem', color: 'var(--color-text-tertiary)' 
                }}
              >
                No img
              </div>
            )}
            <div className={styles.itemDetails}>
              <p className={styles.itemName}>{item.product?.name || item.name || item.productName}</p>
              <p className={styles.itemMeta}>
                Qty: {item.quantity} 
                {item.selectedColor && ` | ${item.selectedColor}`}
                {item.selectedSize && ` | ${item.selectedSize}`}
              </p>
            </div>
            <div className={styles.itemPrice}>
              {formatCurrency((item.price || item.priceSnapshot) * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.couponSection}>
        <Input placeholder="Coupon Code" />
        <Button variant="outline">Apply</Button>
      </div>

      <div className={styles.totals}>
        <div className={styles.totalRow}>
          <span>Subtotal</span>
          <span>{formatCurrency(summary.subtotal)}</span>
        </div>
        <div className={styles.totalRow}>
          <span>Shipping</span>
          <span>{summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}</span>
        </div>
        <div className={`${styles.totalRow} ${styles.discount}`}>
          <span>Discount</span>
          <span>-{formatCurrency(summary.discount)}</span>
        </div>
        <div className={`${styles.totalRow} ${styles.grandTotal}`}>
          <span>Grand Total</span>
          <span>{formatCurrency(summary.grandTotal)}</span>
        </div>
      </div>

      <Button 
        variant="primary" 
        fullWidth 
        size="lg" 
        className={styles.placeOrderBtn}
        onClick={onPlaceOrder}
        isLoading={loading}
      >
        {loading ? 'Placing Order...' : 'Place Order'}
      </Button>
    </div>
  );
};
