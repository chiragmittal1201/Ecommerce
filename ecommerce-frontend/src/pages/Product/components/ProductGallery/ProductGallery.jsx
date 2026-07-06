import React, { useState } from 'react';
import { ProductImage } from '../../../../components/product';
import styles from './ProductGallery.module.scss';

export const ProductGallery = ({ images = [] }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!images || images.length === 0) return null;

  return (
    <div className={styles.gallery}>
      <div className={styles.mainImageContainer}>
        {/* We use key={activeIndex} or just regular src change. 
            ProductImage handles the src change seamlessly. */}
        <ProductImage 
          src={images[activeIndex]} 
          alt={`Product View ${activeIndex + 1}`} 
          aspectRatio="1/1"
          hoverZoom={true}
          className={styles.mainImage}
        />
      </div>
      
      {images.length > 1 && (
        <div className={styles.thumbnailStrip} role="tablist">
          {images.map((img, idx) => (
            <button
              key={idx}
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`View image ${idx + 1}`}
              className={`${styles.thumbnailBtn} ${idx === activeIndex ? styles.active : ''}`}
              onClick={() => setActiveIndex(idx)}
            >
              <img 
                src={img} 
                alt={`Thumbnail ${idx + 1}`} 
                className={styles.thumbnailImg}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
