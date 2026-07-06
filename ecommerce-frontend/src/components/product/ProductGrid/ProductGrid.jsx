import React from 'react';
import styles from './ProductGrid.module.scss';

export const ProductGrid = ({
  children,
  columns = 4,
  gap = 'normal',
  className = ''
}) => {
  return (
    <div
      className={`
        ${styles.grid} 
        ${styles[`cols-${columns}`]} 
        ${styles[`gap-${gap}`]} 
        ${className}
      `}
    >
      {children}
    </div>
  );
};
