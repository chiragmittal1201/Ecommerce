import React from 'react';
import { ProductPrice, ProductRating } from '../../../../components/product';
import styles from './ProductInfo.module.scss';

export const ProductInfo = ({
  product,
  selectedPrimary,
  selectedSub
}) => {
  const displayPrice =
    selectedSub?.price ??
    selectedPrimary?.price ??
    product.price;

  const displayOriginalPrice =
    selectedSub?.compareAtPrice ??
    selectedPrimary?.compareAtPrice ??
    product.originalPrice;

  const displayAvailability =
    selectedSub?.stock > 0
      ? 'In Stock'
      : selectedPrimary?.stock > 0
        ? 'In Stock'
        : product.availability;

  const displaySku =
    selectedSub?.sku ??
    selectedPrimary?.sku ??
    product.sku ??
    product.id.toString().padStart(6, '0');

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
        <span className="body-sm color-text-secondary">SKU: {displaySku}</span>
        <span className={styles.divider}>|</span>
        <span className={`body-sm ${displayAvailability === 'In Stock' ? 'color-success' : 'color-error'}`}>
          {displayAvailability}
        </span>
      </div>

      <div className={styles.priceWrap}>
        <ProductPrice
          price={displayPrice}
          originalPrice={displayOriginalPrice}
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
