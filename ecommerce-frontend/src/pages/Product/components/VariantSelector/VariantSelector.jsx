import React from 'react';
import styles from './VariantSelector.module.scss';

export const VariantSelector = ({
  product,
  selectedPrimary,
  setSelectedPrimary,
  selectedSub,
  setSelectedSub
}) => {
  if (!product?.hasVariants || !product?.variants?.length) return null;

  return (
    <div className={styles.variants}>
      <div className={styles.variantGroup}>
        <div className={styles.header}>
          <span className="body-sm font-medium">Variant:</span>
          <span className="body-sm color-text-secondary">{selectedPrimary?.primaryValue}</span>
        </div>
        <div className={styles.options}>
          {product.variants.map(variant => (
            <button
              key={variant._id || variant.primaryValue}
              className={`${styles.sizeBtn} ${(selectedPrimary?._id || selectedPrimary?.primaryValue) === (variant._id || variant.primaryValue) ? styles.active : ''}`}
              onClick={() => {
                setSelectedPrimary(variant);

                if (variant.subVariants?.length > 0) {
                  const firstSub = variant.subVariants[0];

                  const skuObj = product.skus?.find(
                    s =>
                      s.primaryValue === variant.primaryValue &&
                      s.subValue === firstSub.subValue
                  );

                  setSelectedSub(skuObj || null);
                } else {
                  const skuObj = product.skus?.find(
                    s => s.primaryValue === variant.primaryValue
                  );

                  setSelectedSub(skuObj || null);
                }
              }}
            >
              {variant.primaryValue}
            </button>
          ))}
        </div>
      </div>

      {selectedPrimary?.subVariants?.length > 0 && (
        <div className={styles.variantGroup}>
          <div className={styles.header}>
            <span className="body-sm font-medium">Option:</span>
            <span className="body-sm color-text-secondary">{selectedSub?.subValue}</span>
          </div>
          <div className={styles.options}>
            {selectedPrimary.subVariants.map(sub => (
              <button
                key={sub._id || sub.subValue}
                className={`${styles.sizeBtn} ${selectedSub?.subValue === sub.subValue
                    ? styles.active
                    : ''
                  }`}
                onClick={() => {
                  const skuObj = product.skus?.find(
                    s =>
                      s.primaryValue === selectedPrimary.primaryValue &&
                      s.subValue === sub.subValue
                  );

                  setSelectedSub(skuObj || null);
                }}
              >
                {sub.subValue}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
