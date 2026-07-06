import React from 'react';
import { Container, Button } from '../../../ui';
import { ProductGrid, StandardProductCard } from '../../../product';
import { SectionHeader } from '../../components';
import { motion } from 'framer-motion';
import { fadeUpItem } from '../../../../utils/motion';
import { ArrowRight } from 'lucide-react';
import styles from './NewArrivals.module.scss';

export const NewArrivals = ({ products }) => {
  return (
    <section className={styles.section}>
      <Container>
        <SectionHeader 
          title="New Arrivals" 
          description="Be the first to check out our latest additions."
          action={
            <Button variant="text" as="a" href="/shop?sort=newest">
              Shop New <ArrowRight size={16} />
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
