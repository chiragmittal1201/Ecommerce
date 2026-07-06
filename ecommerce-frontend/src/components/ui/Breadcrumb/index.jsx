import React from 'react';
import styles from './Breadcrumb.module.scss';
import { ChevronRight } from 'lucide-react';

export const Breadcrumb = ({ items = [], className = '', ...props }) => {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="breadcrumb" className={`${styles.breadcrumb} ${className}`.trim()} {...props}>
      <ol className={styles.list}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          
          return (
            <li key={index} className={styles.item} aria-current={isLast ? 'page' : undefined}>
              {item.href && !isLast ? (
                <a href={item.href} className={styles.link}>
                  {item.label}
                </a>
              ) : (
                <span className={isLast ? styles.current : styles.label}>
                  {item.label}
                </span>
              )}
              
              {!isLast && (
                <span className={styles.separator} aria-hidden="true">
                  <ChevronRight size={14} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

Breadcrumb.displayName = 'Breadcrumb';
