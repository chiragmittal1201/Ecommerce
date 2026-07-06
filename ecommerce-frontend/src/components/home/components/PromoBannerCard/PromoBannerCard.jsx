import React from 'react';
import { motion } from 'framer-motion';
import { Image, Button } from '../../../ui';
import { fadeUpItem } from '../../../../utils/motion';
import styles from './PromoBannerCard.module.scss';

export const PromoBannerCard = ({ banner }) => {
  return (
    <motion.div 
      variants={fadeUpItem}
      className={styles.banner}
    >
      <div className={styles.imageContainer}>
        <Image src={banner.image} alt={banner.title} className={styles.image} />
        <div className={styles.overlay} />
      </div>
      
      <div className={styles.content}>
        <h2 className="heading-2">{banner.title}</h2>
        <p className="body-lg">{banner.description}</p>
        <Button variant="secondary" size="lg" as="a" href={banner.link}>
          {banner.ctaText}
        </Button>
      </div>
    </motion.div>
  );
};
