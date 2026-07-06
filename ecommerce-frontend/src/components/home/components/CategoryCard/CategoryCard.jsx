import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Image } from '../../../ui';
import { scaleHover, fadeUpItem } from '../../../../utils/motion';
import styles from './CategoryCard.module.scss';

export const CategoryCard = ({ category }) => {
  return (
    <motion.div variants={fadeUpItem} className={styles.wrapper}>
      <Link to={`/shop?category=${encodeURIComponent(category.name)}`} className={styles.link}>
        <motion.div 
          className={styles.card}
          whileHover="hover"
          initial="initial"
        >
          <div className={styles.imageContainer}>
            <motion.div variants={scaleHover} className={styles.imageInner}>
              <Image 
                src={category.image} 
                alt={category.name} 
                className={styles.image}
              />
            </motion.div>
            <div className={styles.overlay} />
          </div>
          
          <div className={styles.content}>
            <h3 className="heading-3">{category.name}</h3>
            <span className={`body-sm ${styles.count}`}>
              {category.productCount} Products
            </span>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
};
