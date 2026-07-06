import React from 'react';
import { motion } from 'framer-motion';
import { Image } from '../../../ui';
import { fadeUpItem } from '../../../../utils/motion';
import styles from './BrandLogoCard.module.scss';

export const BrandLogoCard = ({ brand }) => {
  return (
    <motion.a 
      href={brand.link}
      className={styles.card}
      variants={fadeUpItem}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Image 
        src={brand.logo} 
        alt={brand.name} 
        className={styles.logo}
      />
    </motion.a>
  );
};
