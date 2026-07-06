import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import { ROUTES } from '../../../constants/routes';
import styles from './CartButton.module.scss';

export const CartButton = ({ badgeCount = 0, className = '' }) => {
  return (
    <Link to={ROUTES.CART} className={`${styles.cartButton} ${className}`.trim()} aria-label={`View cart, ${badgeCount} items`}>
      <ShoppingCart size={20} />
      {badgeCount > 0 && (
        <motion.span 
          key={badgeCount}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
          className={styles.badge}
        >
          {badgeCount}
        </motion.span>
      )}
    </Link>
  );
};
