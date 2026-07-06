import React from 'react';
import { Search } from 'lucide-react';
import { Button } from '../../ui';
import styles from './SearchTrigger.module.scss';

export const SearchTrigger = ({ className = '' }) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={`${styles.trigger} ${className}`.trim()}
      aria-label="Open search"
      onClick={() => {
        // Future: Open search modal or expand search input
      }}
    >
      <Search size={20} />
    </Button>
  );
};
