import React from 'react';
import styles from './CarouselDots.module.scss';

export const CarouselDots = ({ total, current, onChange, className = '' }) => {
  return (
    <div className={`${styles.dots} ${className}`}>
      {Array.from({ length: total }).map((_, index) => (
        <button
          key={index}
          className={`${styles.dot} ${index === current ? styles.active : ''}`}
          onClick={() => onChange(index)}
          aria-label={`Go to slide ${index + 1}`}
        />
      ))}
    </div>
  );
};
