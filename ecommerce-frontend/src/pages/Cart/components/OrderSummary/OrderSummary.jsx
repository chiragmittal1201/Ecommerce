import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../../../components/ui';
import { ROUTES } from '../../../../constants/routes';
import styles from './OrderSummary.module.scss';

export const OrderSummary = ({ subtotal, shipping, discount, total }) => {
  return (
    <div className={styles.summaryContainer}>
      <h2 className={`heading-md ${styles.title}`}>Order Summary</h2>

      <div className={styles.lineItems}>
        <div className={styles.lineItem}>
          <span className="color-text-secondary">Subtotal</span>
          <span className="font-medium">₹{subtotal.toLocaleString()}</span>
        </div>

        <div className={styles.lineItem}>
          <span className="color-text-secondary">Shipping</span>
          <span className="font-medium">{shipping === 0 ? 'Free' : `₹${shipping.toLocaleString()}`}</span>
        </div>

        {discount > 0 && (
          <div className={styles.lineItem}>
            <span className="color-text-secondary">Discount</span>
            <span className="color-success">-₹{discount.toLocaleString()}</span>
          </div>
        )}
      </div>

      <div className={styles.totalRow}>
        <span className="font-semibold">Grand Total</span>
        <span className="heading-md">₹{total.toLocaleString()}</span>
      </div>

      <div className={styles.couponSection}>
        <input
          type="text"
          placeholder="Enter coupon code"
          className={styles.couponInput}
          aria-label="Coupon code"
        />
        <Button variant="outline" className={styles.applyBtn}>Apply</Button>
      </div>

      {/* TODO: Coupon/discount logic will be implemented during Checkout integration */}

      <Link to={ROUTES.CHECKOUT} style={{ display: 'block' }}>
        <Button variant="primary" size="lg" className={styles.checkoutBtn}>
          Proceed to Checkout
        </Button>
      </Link>

      <p className={`body-sm color-text-secondary ${styles.secureText}`}>
        Your information is protected and secure.
      </p>
    </div>
  );
};
