import React from 'react';
import styles from './ProductBadge.module.scss';

export const ProductBadge = ({
  children,
  variant = 'default',
  className = ''
}) => {
  return (
    <span className={`${styles.badge} ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
};
