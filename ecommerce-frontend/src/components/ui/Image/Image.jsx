import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import styles from './Image.module.scss';

export const Image = ({ src, alt, className = '', fallbackSrc, ...props }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const currentSrc = hasError ? fallbackSrc : src;

  return (
    <div className={`${styles.imageWrapper} ${className}`}>
      {isLoading && !hasError && (
        <div className={styles.placeholder}>
          <div className={styles.shimmer} />
        </div>
      )}
      {hasError && !fallbackSrc ? (
        <div className={styles.errorFallback}>
          <ImageIcon size={32} />
        </div>
      ) : (
        <img
          src={currentSrc}
          alt={alt}
          onLoad={handleLoad}
          onError={handleError}
          className={`${styles.image} ${isLoading ? styles.hidden : ''}`}
          {...props}
        />
      )}
    </div>
  );
};
