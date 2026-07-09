import React from 'react';
import styles from './AdminUI.module.scss';

export const AdminCard = ({ children, title, action, className = '' }) => {
  return (
    <div className={`${styles.adminCard} ${className}`}>
      {(title || action) && (
        <div className={styles.cardHeader}>
          {title && <h3 className={styles.cardTitle}>{title}</h3>}
          {action && <div className={styles.cardAction}>{action}</div>}
        </div>
      )}
      <div className={styles.cardContent}>
        {children}
      </div>
    </div>
  );
};

export const StatCard = ({ title, value, icon: Icon, trend }) => {
  return (
    <div className={styles.statCard}>
      <div className={styles.statHeader}>
        <h4 className={styles.statTitle}>{title}</h4>
        {Icon && (
          <div className={styles.statIcon}>
            <Icon size={20} />
          </div>
        )}
      </div>
      <div className={styles.statBody}>
        <div className={styles.statValue}>{value}</div>
        {trend !== undefined && (
          <div className={`${styles.statTrend} ${trend >= 0 ? styles.positive : styles.negative}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </div>
        )}
      </div>
    </div>
  );
};
