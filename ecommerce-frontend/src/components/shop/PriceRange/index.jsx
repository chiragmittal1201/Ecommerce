import React from 'react';
import styles from './PriceRange.module.scss';
import { formatCurrency } from '../../../utils/currency';

export const PriceRange = ({ minPrice = 0, maxPrice = 100000, onChange }) => {
  const minLimit = 0;
  const maxLimit = 100000;
  
  // Guard against undefined props during initial render if filters state hasn't populated yet
  const safeMin = minPrice ?? minLimit;
  const safeMax = maxPrice ?? maxLimit;

  const leftPercent = ((safeMin - minLimit) / (maxLimit - minLimit)) * 100;
  const rightPercent = 100 - ((safeMax - minLimit) / (maxLimit - minLimit)) * 100;

  return (
    <div className={styles.priceRange}>
      <div className={styles.sliderTrack}>
        <div className={styles.sliderFill} style={{ left: `${leftPercent}%`, right: `${rightPercent}%` }} />
        
        <input 
          type="range"
          min={minLimit}
          max={maxLimit}
          value={safeMin}
          onChange={(e) => {
            if (onChange) onChange(Math.min(Number(e.target.value), safeMax - 10), safeMax);
          }}
          className={styles.rangeInput}
          aria-label="Minimum price"
        />
        <input 
          type="range"
          min={minLimit}
          max={maxLimit}
          value={safeMax}
          onChange={(e) => {
            if (onChange) onChange(safeMin, Math.max(Number(e.target.value), safeMin + 10));
          }}
          className={styles.rangeInput}
          aria-label="Maximum price"
        />
      </div>
      
      <div className={styles.values}>
        <div className={styles.valueBox}>{formatCurrency(safeMin)}</div>
        <span className={styles.separator}>—</span>
        <div className={styles.valueBox}>{formatCurrency(safeMax)}</div>
      </div>
    </div>
  );
};
