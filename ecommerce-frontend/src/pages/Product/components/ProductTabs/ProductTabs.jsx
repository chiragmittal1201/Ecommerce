import React, { useState } from 'react';
import styles from './ProductTabs.module.scss';

export const ProductTabs = ({ product }) => {
  const [activeTab, setActiveTab] = useState('description');

  const tabs = [
    { id: 'description', label: 'Description' },
    { id: 'specifications', label: 'Specifications' },
    { id: 'reviews', label: `Reviews (${product.reviews})` }
  ];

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
              {product.description || "Elevate your space with our premium product, designed to offer unparalleled comfort and timeless style. The minimalist aesthetic seamlessly blends with any decor, while the high-quality construction ensures durability that lasts for years. Whether you are upgrading your home or office, this piece provides the perfect combination of form and function."}
            </p>
            <p className="body-md color-text-secondary" style={{ marginTop: '1rem' }}>
              Featuring sustainable materials and expert craftsmanship, every detail has been carefully considered. Easy to clean and maintain, it's the ideal choice for modern living.
            </p>
          </div>
        )}
        
        {activeTab === 'specifications' && (
          <div className="animate-in fade-in duration-300">
            <ul className={styles.specsList}>
              <li>
                <span className={styles.specLabel}>Brand</span>
                <span className={styles.specValue}>{product.brand}</span>
              </li>
              <li>
                <span className={styles.specLabel}>Category</span>
                <span className={styles.specValue}>{product.category}</span>
              </li>
              <li>
                <span className={styles.specLabel}>SKU</span>
                <span className={styles.specValue}>{product.id.toString().padStart(6, '0')}</span>
              </li>
              <li>
                <span className={styles.specLabel}>Materials</span>
                <span className={styles.specValue}>Premium grade</span>
              </li>
              <li>
                <span className={styles.specLabel}>Dimensions</span>
                <span className={styles.specValue}>Standard sizing</span>
              </li>
              <li>
                <span className={styles.specLabel}>Care Instructions</span>
                <span className={styles.specValue}>Wipe clean with a damp cloth</span>
              </li>
            </ul>
          </div>
        )}
        
        {activeTab === 'reviews' && (
          <div className="animate-in fade-in duration-300">
            <div className={styles.reviewsPlaceholder}>
              <h3 className="heading-md">Customer Reviews</h3>
              <p className="body-sm color-text-secondary">
                {product.rating} out of 5 stars based on {product.reviews} reviews.
              </p>
              
              <div className={styles.reviewItem}>
                <div className={styles.reviewHeader}>
                  <span className="font-medium">Sarah M.</span>
                  <span className="body-sm color-text-secondary">Verified Buyer</span>
                </div>
                <div className={styles.reviewStars}>★★★★★</div>
                <p className="body-md color-text-secondary">
                  Absolutely love this! The quality is amazing and it looks perfect in my space. Highly recommend.
                </p>
              </div>
              
              <div className={styles.reviewItem}>
                <div className={styles.reviewHeader}>
                  <span className="font-medium">David T.</span>
                  <span className="body-sm color-text-secondary">Verified Buyer</span>
                </div>
                <div className={styles.reviewStars}>★★★★☆</div>
                <p className="body-md color-text-secondary">
                  Great product, sturdy and well-designed. Delivery was prompt as well.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
