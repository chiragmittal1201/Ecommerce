import React from 'react';
import styles from './EmptyState.module.scss';
import { PackageOpen } from 'lucide-react';

export const EmptyState = ({
  title,
  description,
  illustration,
  action,
  className = '',
  ...props
}) => {
  return (
    <div className={`${styles.emptyState} ${className}`.trim()} {...props}>
      <div className={styles.illustration}>
        {illustration || <PackageOpen size={64} strokeWidth={1} />}
      </div>
      
      {title && <h3 className={styles.title}>{title}</h3>}
      {description && <p className={styles.description}>{description}</p>}
      
      {action && <div className={styles.actionWrapper}>{action}</div>}
    </div>
  );
};

EmptyState.displayName = 'EmptyState';
