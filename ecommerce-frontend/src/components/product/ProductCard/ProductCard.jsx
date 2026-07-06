import React from 'react';
import styles from './ProductCard.module.scss';

export const ProductCard = ({ children, className = '', layout = 'default' }) => {
  return (
    <article className={`${styles.card} ${styles[layout]} ${className}`}>
      {children}
    </article>
  );
};

ProductCard.ImageWrapper = ({ children, className = '' }) => (
  <div className={`${styles.imageWrapper} ${className}`}>
    {children}
  </div>
);

ProductCard.BadgeOverlay = ({ children, position = 'top-left', className = '' }) => (
  <div className={`${styles.badgeOverlay} ${styles[position]} ${className}`}>
    {children}
  </div>
);

ProductCard.HoverActions = ({ children, className = '' }) => (
  <div className={`${styles.hoverActions} ${className}`}>
    {children}
  </div>
);

ProductCard.Body = ({ children, className = '' }) => (
  <div className={`${styles.body} ${className}`}>
    {children}
  </div>
);

ProductCard.Title = ({ children, className = '' }) => (
  <h3 className={`${styles.title} ${className}`}>
    {children}
  </h3>
);

ProductCard.Category = ({ children, className = '' }) => (
  <span className={`${styles.category} ${className}`}>
    {children}
  </span>
);
