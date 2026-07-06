import React from 'react';
import styles from './Tooltip.module.scss';

export const Tooltip = ({
  content,
  children,
  position = 'top',
  className = '',
  ...props
}) => {
  if (!content) return children;

  return (
    <div className={`${styles.tooltipWrapper} ${className}`.trim()} {...props}>
      {children}
      <div className={`${styles.tooltip} ${styles[position]}`} role="tooltip">
        {content}
      </div>
    </div>
  );
};

Tooltip.displayName = 'Tooltip';
