import React from 'react';
import styles from './Pagination.module.scss';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Button } from '../Button';

export const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className = '',
  ...props
}) => {
  if (totalPages <= 1) return null;

  const handlePrevious = () => {
    if (currentPage > 1 && onPageChange) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages && onPageChange) {
      onPageChange(currentPage + 1);
    }
  };

  // Simple rendering logic for page numbers (can be expanded for complex ellipis logic)
  const renderPages = () => {
    const pages = [];
    
    // Always show first page
    pages.push(
      <Button
        key={1}
        variant={currentPage === 1 ? 'primary' : 'ghost'}
        size="sm"
        onClick={() => onPageChange?.(1)}
        aria-current={currentPage === 1 ? 'page' : undefined}
      >
        1
      </Button>
    );

    if (currentPage > 3) {
      pages.push(
        <span key="ellipsis-1" className={styles.ellipsis}>
          <MoreHorizontal size={16} />
        </span>
      );
    }

    // Prev Page (if applicable)
    if (currentPage > 2) {
      pages.push(
        <Button
          key={currentPage - 1}
          variant="ghost"
          size="sm"
          onClick={() => onPageChange?.(currentPage - 1)}
        >
          {currentPage - 1}
        </Button>
      );
    }

    // Current Page (if not 1 or totalPages)
    if (currentPage !== 1 && currentPage !== totalPages) {
      pages.push(
        <Button
          key={currentPage}
          variant="primary"
          size="sm"
          aria-current="page"
        >
          {currentPage}
        </Button>
      );
    }

    // Next Page (if applicable)
    if (currentPage < totalPages - 1) {
      pages.push(
        <Button
          key={currentPage + 1}
          variant="ghost"
          size="sm"
          onClick={() => onPageChange?.(currentPage + 1)}
        >
          {currentPage + 1}
        </Button>
      );
    }

    if (currentPage < totalPages - 2) {
      pages.push(
        <span key="ellipsis-2" className={styles.ellipsis}>
          <MoreHorizontal size={16} />
        </span>
      );
    }

    // Always show last page
    pages.push(
      <Button
        key={totalPages}
        variant={currentPage === totalPages ? 'primary' : 'ghost'}
        size="sm"
        onClick={() => onPageChange?.(totalPages)}
        aria-current={currentPage === totalPages ? 'page' : undefined}
      >
        {totalPages}
      </Button>
    );

    return pages;
  };

  return (
    <nav
      aria-label="Pagination Navigation"
      className={`${styles.pagination} ${className}`.trim()}
      {...props}
    >
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrevious}
        disabled={currentPage === 1}
        aria-label="Previous Page"
        leftIcon={<ChevronLeft size={16} />}
      >
        Previous
      </Button>
      
      <div className={styles.pagesContainer}>
        {renderPages()}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={handleNext}
        disabled={currentPage === totalPages}
        aria-label="Next Page"
        rightIcon={<ChevronRight size={16} />}
      >
        Next
      </Button>
    </nav>
  );
};

Pagination.displayName = 'Pagination';
