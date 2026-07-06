import React, { useRef } from 'react';
import { Container } from '../../../ui';
import { StandardProductCard } from '../../../product';
import { SectionHeader } from '../../components';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './BestSellers.module.scss';

export const BestSellers = ({ products }) => {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' 
        ? scrollLeft - clientWidth / 2 
        : scrollLeft + clientWidth / 2;
        
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <section className={styles.section}>
      <Container>
        <SectionHeader 
          title="Best Sellers" 
          description="Our most loved products by customers worldwide."
          action={
            <div className={styles.controls}>
              <button 
                onClick={() => scroll('left')} 
                className={styles.controlBtn}
                aria-label="Scroll left"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={() => scroll('right')} 
                className={styles.controlBtn}
                aria-label="Scroll right"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          }
        />
        
        <div className={styles.carouselWrapper}>
          <div className={styles.carousel} ref={scrollRef}>
            {products.map((product) => (
              <div key={product.id} className={styles.slide}>
                <StandardProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
};
