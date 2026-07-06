import React from 'react';
import { Container, Button } from '../../../ui';
import { ProductGrid, StandardProductCard } from '../../../product';
import { SectionHeader } from '../../components';
import { motion } from 'framer-motion';
import { fadeUpItem } from '../../../../utils/motion';
import { ArrowRight } from 'lucide-react';
import styles from './FeaturedProducts.module.scss';

export const FeaturedProducts = ({ products }) => {
  return (
    <section className={styles.section}>
      <Container>
        <SectionHeader 
          title="Featured Products" 
          description="Handpicked just for you based on the latest trends."
          action={
            <Button variant="text" as="a" href="/shop">
              View All <ArrowRight size={16} />
            </Button>
          }
        />
        
        <motion.div
          variants={fadeUpItem}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          <ProductGrid columns={4}>
            {products.map(product => (
              <StandardProductCard key={product.id} product={product} />
            ))}
          </ProductGrid>
        </motion.div>
      </Container>
    </section>
  );
};
