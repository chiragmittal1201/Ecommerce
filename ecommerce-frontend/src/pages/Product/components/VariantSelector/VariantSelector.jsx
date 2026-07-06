import React from 'react';
import styles from './VariantSelector.module.scss';

export const VariantSelector = ({ 
  availableColors = [], 
  availableSizes = [], 
  selectedColor, 
  setSelectedColor, 
  selectedSize, 
  setSelectedSize 
}) => {
  const cssColorMap = {
    'Black': '#000000',
    'White': '#FFFFFF',
    'Brown': '#8B4513',
    'Grey': '#808080',
    'Blue': '#0000FF',
    'Green': '#008000'
  };

  return (
    <div className={styles.variants}>
      {availableColors.length > 0 && (
        <div className={styles.variantGroup}>
          <div className={styles.header}>
            <span className="body-sm font-medium">Color:</span>
            <span className="body-sm color-text-secondary">{selectedColor}</span>
          </div>
          <div className={styles.options}>
            {availableColors.map(color => (
              <button
                key={color}
                className={`${styles.colorBtn} ${selectedColor === color ? styles.active : ''}`}
                style={{ backgroundColor: cssColorMap[color] || color }}
                onClick={() => setSelectedColor(color)}
                aria-label={`Select color ${color}`}
                title={color}
              />
            ))}
          </div>
        </div>
      )}

      {availableSizes.length > 0 && (
        <div className={styles.variantGroup}>
          <div className={styles.header}>
            <span className="body-sm font-medium">Size:</span>
            <span className="body-sm color-text-secondary">{selectedSize}</span>
          </div>
          <div className={styles.options}>
            {availableSizes.map(size => (
              <button
                key={size}
                className={`${styles.sizeBtn} ${selectedSize === size ? styles.active : ''}`}
                onClick={() => setSelectedSize(size)}
                aria-label={`Select size ${size}`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
