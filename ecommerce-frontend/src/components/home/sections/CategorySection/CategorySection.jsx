import React from 'react';
import { Container } from '../../../ui';
import { SectionHeader, CategoryCard } from '../../components';
import { motion } from 'framer-motion';
import { staggerContainer } from '../../../../utils/motion';
import styles from './CategorySection.module.scss';

export const CategorySection = ({ categories }) => {
  return (
    <section className={styles.section}>
      <Container>
        <SectionHeader 
          title="Shop by Category" 
          description="Explore our wide range of categories to find exactly what you're looking for."
        />
        
        <motion.div 
          className={styles.grid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {categories.map(category => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </motion.div>
      </Container>
    </section>
  );
};
