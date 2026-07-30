import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { HeroSlide, CarouselControls, CarouselDots } from '../../components';
import styles from './HeroCarousel.module.scss';

export const HeroCarousel = ({ slides, autoPlayInterval = 5000 }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  useEffect(() => {
    if (isHovered) return;
    
    const interval = setInterval(nextSlide, autoPlayInterval);
    return () => clearInterval(interval);
  }, [nextSlide, autoPlayInterval, isHovered]);
if (!slides || slides.length === 0) {
    return null;
}
  return (
    <section 
      className={styles.hero}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={styles.slidesContainer}>
        <AnimatePresence initial={false} mode="wait">
          <HeroSlide 
            key={currentIndex} 
            slide={slides[currentIndex]} 
            isActive={true} 
          />
        </AnimatePresence>
      </div>

      <CarouselControls 
        onPrev={prevSlide} 
        onNext={nextSlide} 
        className={styles.controls} 
      />
      
      <CarouselDots 
        total={slides.length} 
        current={currentIndex} 
        onChange={setCurrentIndex} 
        className={styles.dots}
      />
    </section>
  );
};
