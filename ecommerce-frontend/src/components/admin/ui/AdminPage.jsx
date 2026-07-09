import React from 'react';
import styles from './AdminUI.module.scss';

export const AdminPage = ({ children }) => {
  return (
    <div className={styles.adminPage}>
      {children}
    </div>
  );
};

export const PageHeader = ({ title, subtitle, action }) => {
  return (
    <div className={styles.pageHeader}>
      <div className={styles.titleSection}>
        <h1>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {action && (
        <div className={styles.actionSection}>
          {action}
        </div>
      )}
    </div>
  );
};
