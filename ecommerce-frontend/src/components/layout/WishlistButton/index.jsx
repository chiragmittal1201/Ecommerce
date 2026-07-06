import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { ROUTES } from '../../../constants/routes';
import styles from './WishlistButton.module.scss';

export const WishlistButton = ({ badgeCount = 0, className = '' }) => {
  return (
    <Link to={ROUTES.WISHLIST} className={`${styles.wishlistButton} ${className}`.trim()} aria-label={`View wishlist, ${badgeCount} items`}>
      <Heart size={20} />
      {badgeCount > 0 && (
        <span className={styles.badge}>{badgeCount}</span>
      )}
    </Link>
  );
};
