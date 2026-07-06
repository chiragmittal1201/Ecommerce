import React from 'react';
import { motion } from 'framer-motion';
import { Button, Image } from '../../../ui';
import { fadeUpItem } from '../../../../utils/motion';
import styles from './HeroSlide.module.scss';

export const HeroSlide = ({ slide, isActive }) => {
  return (
    <div className={`${styles.slide} ${isActive ? styles.active : ''} ${styles[`theme${slide.textTheme || 'Light'}`]} ${styles[`align${slide.contentAlignment || 'Left'}`]}`}>
      <div className={styles.imageContainer}>
        <Image 
          src={slide.image} 
          alt={slide.title} 
          className={styles.image} 
          style={{ objectPosition: slide.objectPosition || 'center' }}
        />
        <div className={`${styles.overlay} ${styles[`overlay${slide.overlayOpacity || 'Medium'}`]}`} />
      </div>
      
      <div className={styles.contentWrapper}>
        <motion.div 
          className={styles.content}
          initial="hidden"
          animate={isActive ? "show" : "hidden"}
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: { staggerChildren: 0.2, delayChildren: 0.3 }
            }
          }}
        >
          <motion.span variants={fadeUpItem} className={`heading-4 ${styles.subtitle}`}>
            {slide.subtitle}
          </motion.span>
          
          <motion.h1 variants={fadeUpItem} className={`heading-1 ${styles.title}`}>
            {slide.title}
          </motion.h1>
          
          <motion.p variants={fadeUpItem} className={`body-lg ${styles.description}`}>
            {slide.description}
          </motion.p>
          
          <motion.div variants={fadeUpItem} className={styles.actions}>
            <Button variant={slide.buttonVariant || "primary"} size="lg" as="a" href={slide.link}>
              {slide.ctaText}
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
