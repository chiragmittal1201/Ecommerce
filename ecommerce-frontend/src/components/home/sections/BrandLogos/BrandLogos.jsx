import React from 'react';
import { Container } from '../../../ui';
import { BrandLogoCard } from '../../components';
import { motion } from 'framer-motion';
import { staggerContainer } from '../../../../utils/motion';
import styles from './BrandLogos.module.scss';

export const BrandLogos = ({ brands }) => {
  return (
    <section className={styles.section}>
      <Container>
        <motion.div 
          className={styles.grid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {brands.map(brand => (
            <BrandLogoCard key={brand.id} brand={brand} />
          ))}
        </motion.div>
      </Container>
    </section>
  );
};
