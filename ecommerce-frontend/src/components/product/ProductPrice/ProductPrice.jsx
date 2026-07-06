import React from 'react';
import styles from './ProductPrice.module.scss';
import { formatCurrency } from '../../../utils/currency';

export const ProductPrice = ({
  price,
  originalPrice,
  className = ''
}) => {
  const hasDiscount = originalPrice && originalPrice > price;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  return (
    <div className={`${styles.priceContainer} ${className}`}>
      {hasDiscount && (
        <span className={styles.originalPrice}>
          {formatCurrency(originalPrice)}
        </span>
      )}
      <span className={`${styles.currentPrice} ${hasDiscount ? styles.salePrice : ''}`}>
        {formatCurrency(price)}
      </span>
      {hasDiscount && (
        <span className={styles.discountPercent}>
          -{discountPercent}%
        </span>
      )}
    </div>
  );
};
