import React from 'react';
import { ProductGrid, StandardProductCard } from '../../../../components/product';
import styles from './RelatedProducts.module.scss';

export const RelatedProducts = ({ products = [] }) => {
  if (!products || products.length === 0) return null;

  return (
    <div className={styles.relatedContainer}>
      <div className={styles.header}>
        <h2 className="heading-xl">You Might Also Like</h2>
      </div>
      <ProductGrid>
        {products.map(product => (
          <StandardProductCard key={product.id} product={product} />
        ))}
      </ProductGrid>
    </div>
  );
};
