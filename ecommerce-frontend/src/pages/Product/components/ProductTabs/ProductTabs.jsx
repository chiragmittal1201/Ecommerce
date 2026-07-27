import React, { useState } from 'react';
import ProductReviews from '../ProductReviews/ProductReviews';
import styles from './ProductTabs.module.scss';

export const ProductTabs = ({ product, selectedPrimary, selectedSub }) => {
  const [activeTab, setActiveTab] = useState('description');

  const tabs = [
    { id: 'description', label: 'Description' },
    { id: 'specifications', label: 'Specifications' },
    { id: 'reviews', label: 'Reviews' }
  ];

  const getCombinedSpecs = () => {
    const specs = [];
    if (product.attributes?.length) {
      specs.push(...product.attributes);
    }
    if (product.hasVariants && product.variantConfig) {
      if (selectedPrimary && product.variantConfig.primaryAttribute?.name) {
        specs.push({
          attribute: { name: product.variantConfig.primaryAttribute.name },
          value: selectedPrimary.primaryValue?.value || selectedPrimary.primaryValue
        });
      }
      if (selectedSub && product.variantConfig.subAttribute?.name) {
        specs.push({
          attribute: { name: product.variantConfig.subAttribute.name },
          value: selectedSub.subValue?.value || selectedSub.subValue
        });
      }
    }
    return specs;
  };

  const combinedSpecs = getCombinedSpecs();

  return (
    <div className={styles.tabsContainer}>
      <div className={styles.tabList} role="tablist">
        {tabs.map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.active : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      <div className={styles.tabContent}>
        {activeTab === 'description' && (
          <div className="animate-in fade-in duration-300">
            <p className="body-md color-text-secondary">
              {product.description || "Elevate your space with our premium product, designed to offer unparalleled comfort and timeless style."}
            </p>
          </div>
        )}
        
        {activeTab === 'specifications' && (
          <div className="animate-in fade-in duration-300">
            {combinedSpecs.length === 0 ? (
              <p className="body-md color-text-secondary">No specifications available.</p>
            ) : (
              <ul className={styles.specsList}>
                {combinedSpecs.map((attr, index) => (
                  <li key={index}>
                    <span className={styles.specLabel}>{attr.attribute?.name || 'Unknown'}</span>
                    <span className={styles.specValue}>{attr.value}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        
        {activeTab === 'reviews' && (
          <div className="animate-in fade-in duration-300">
            <ProductReviews product={product} />
          </div>
        )}

      </div>
    </div>
  );
};
