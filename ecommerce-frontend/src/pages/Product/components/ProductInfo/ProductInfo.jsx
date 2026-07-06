import React from 'react';
import { ProductPrice, ProductRating } from '../../../../components/product';
import styles from './ProductInfo.module.scss';

export const ProductInfo = ({ product }) => {
  return (
    <div className={styles.productInfo}>
      <div className={styles.header}>
        <span className={`body-sm color-text-secondary ${styles.brand}`}>{product.brand}</span>
        <h1 className={`heading-lg ${styles.title}`}>{product.name}</h1>
      </div>

      <div className={styles.meta}>
        <div className={styles.ratingWrap}>
          <ProductRating rating={product.rating} reviews={product.reviews} />
        </div>
        <span className={styles.divider}>|</span>
        <span className="body-sm color-text-secondary">SKU: {product.id.toString().padStart(6, '0')}</span>
        <span className={styles.divider}>|</span>
        <span className={`body-sm ${product.availability === 'In Stock' ? 'color-success' : 'color-error'}`}>
          {product.availability}
        </span>
      </div>

      <div className={styles.priceWrap}>
        <ProductPrice 
          price={product.price} 
          originalPrice={product.originalPrice} 
          className={styles.priceComponent}
        />
      </div>

      <div className={styles.description}>
        <p className="body-md color-text-secondary">
          {product.description || "Experience the perfect blend of style and functionality with our premium product. Carefully crafted with high-quality materials to ensure durability and aesthetic appeal for your home or workspace."}
        </p>
      </div>
    </div>
  );
};
