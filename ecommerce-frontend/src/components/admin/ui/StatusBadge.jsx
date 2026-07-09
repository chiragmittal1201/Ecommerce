import React from 'react';
import styles from './AdminUI.module.scss';

const STATUS_VARIANTS = {
  // Orders
  pending: 'warning',
  confirmed: 'info',
  processing: 'info',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'danger',
  returned: 'danger',
  // General
  active: 'success',
  inactive: 'default',
  draft: 'default'
};

export const StatusBadge = ({ status }) => {
  const statusLower = status?.toLowerCase() || '';
  const variant = STATUS_VARIANTS[statusLower] || 'default';
  
  return (
    <span className={`${styles.statusBadge} ${styles[variant]}`}>
      {status}
    </span>
  );
};
