import React from 'react';
import { Skeleton } from '../../ui';
import { ProductGrid } from '../ProductGrid';
import styles from './ProductSkeleton.module.scss';

export const ProductSkeleton = ({ layout = 'default', className = '' }) => {
  return (
    <div className={`${styles.skeletonCard} ${styles[layout]} ${className}`}>
      <Skeleton className={styles.imagePlaceholder} height="auto" />
      <div className={styles.body}>
        <Skeleton className={styles.titlePlaceholder} height="16px" width="80%" />
        <Skeleton className={styles.titlePlaceholderShort} height="16px" width="50%" />
        <Skeleton className={styles.pricePlaceholder} height="24px" width="40%" />
      </div>
    </div>
  );
};

export const ProductGridSkeleton = ({ count = 8, columns = 4, gap = 'normal' }) => {
  return (
    <ProductGrid columns={columns} gap={gap}>
      {[...Array(count)].map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </ProductGrid>
  );
};

export const ProductListSkeleton = ({ count = 4, gap = 'normal' }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: `var(--spacing-${gap === 'normal' ? '6' : '4'})` }}>
      {[...Array(count)].map((_, i) => (
        <ProductSkeleton key={i} layout="horizontal" />
      ))}
    </div>
  );
};
