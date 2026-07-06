import React from 'react';
import styles from './ResultsHeader.module.scss';

export const ResultsHeader = ({ totalCount, startIndex, endIndex }) => {
  return (
    <div className={styles.header}>
      <p className="body-md color-text-secondary">
        Showing {startIndex}–{endIndex} of {totalCount} Products
      </p>
    </div>
  );
};
