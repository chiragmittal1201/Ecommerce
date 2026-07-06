import React from 'react';
import { Star, StarHalf } from 'lucide-react';
import styles from './ProductRating.module.scss';

export const ProductRating = ({
  rating = 0,
  reviewCount = 0,
  className = ''
}) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className={`${styles.ratingContainer} ${className}`} aria-label={`Rating: ${rating} out of 5 stars`}>
      <div className={styles.stars}>
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className={styles.starFilled} size={14} fill="currentColor" />
        ))}
        {hasHalfStar && (
          <div className={styles.halfStarContainer}>
            <StarHalf className={styles.starFilled} size={14} fill="currentColor" />
          </div>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className={styles.starEmpty} size={14} />
        ))}
      </div>
      {reviewCount > 0 && (
        <span className={styles.reviewCount}>({reviewCount})</span>
      )}
    </div>
  );
};
