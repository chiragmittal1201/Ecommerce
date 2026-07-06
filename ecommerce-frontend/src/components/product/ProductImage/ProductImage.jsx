import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import styles from './ProductImage.module.scss';

export const ProductImage = ({
  src,
  alt,
  aspectRatio = '1/1',
  hoverZoom = true,
  className = ''
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div
      className={`${styles.imageWrapper} ${hoverZoom ? 'image-zoom-container' : ''} ${className}`}
      style={{ aspectRatio }}
    >
      {!isLoaded && !hasError && (
        <div className={styles.loadingPlaceholder} />
      )}

      {hasError || !src ? (
        <div className={styles.fallback}>
          <ImageIcon size={48} className={styles.fallbackIcon} />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          className={`${styles.image} ${isLoaded ? styles.loaded : ''}`}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          loading="lazy"
        />
      )}
    </div>
  );
};
