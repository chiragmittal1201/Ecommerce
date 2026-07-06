import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './CarouselControls.module.scss';

export const CarouselControls = ({ onNext, onPrev, className = '' }) => {
  return (
    <div className={`${styles.controls} ${className}`}>
      <button 
        className={styles.button} 
        onClick={onPrev}
        aria-label="Previous slide"
      >
        <ChevronLeft size={24} />
      </button>
      <button 
        className={styles.button} 
        onClick={onNext}
        aria-label="Next slide"
      >
        <ChevronRight size={24} />
      </button>
    </div>
  );
};
