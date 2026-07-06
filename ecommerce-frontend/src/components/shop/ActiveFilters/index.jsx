import React from 'react';
import { X } from 'lucide-react';
import { Badge } from '../../ui';
import styles from './ActiveFilters.module.scss';
import { formatCurrency } from '../../../utils/currency';

export const ActiveFilters = ({ filters, searchQuery, onRemoveFilter, onClearAll }) => {
  const activeChips = [];

  if (searchQuery) {
    activeChips.push({ type: 'search', value: searchQuery, label: `Search: "${searchQuery}"` });
  }

  ['categories', 'brands', 'availability', 'colors', 'sizes'].forEach(group => {
    if (filters[group] && filters[group].length > 0) {
      filters[group].forEach(val => {
        activeChips.push({ type: group, value: val, label: val });
      });
    }
  });

  if (filters.ratings && filters.ratings.length > 0) {
    filters.ratings.forEach(rating => {
      activeChips.push({ type: 'ratings', value: rating, label: `>= ${rating} Stars` });
    });
  }

  if ((filters.minPrice !== undefined && filters.minPrice > 0) || 
      (filters.maxPrice !== undefined && filters.maxPrice < 2000)) {
    activeChips.push({ 
      type: 'price', 
      value: 'price', 
      label: `Price: ${formatCurrency(filters.minPrice || 0)} – ${formatCurrency(filters.maxPrice || 2000)}` 
    });
  }

  if (activeChips.length === 0) return null;

  return (
    <div className={styles.activeFilters}>
      <div className={styles.pillContainer}>
        {activeChips.map((chip, idx) => (
          <Badge key={`${chip.type}-${chip.value}-${idx}`} variant="default" className={styles.pill}>
            {chip.label}
            <button 
              className={styles.removeBtn} 
              aria-label={`Remove ${chip.label} filter`}
              onClick={() => onRemoveFilter(chip.type, chip.value)}
            >
              <X size={14} />
            </button>
          </Badge>
        ))}
      </div>
      
      <button className={`body-sm ${styles.clearBtn}`} onClick={onClearAll}>
        Clear All
      </button>
    </div>
  );
};
