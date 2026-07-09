import React from 'react';
import styles from './AdminUI.module.scss';

export const DashboardSkeleton = () => {
  return (
    <div className={styles.dashboardSkeleton}>
      <div className={styles.statsGrid}>
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className={`${styles.skeletonCard} ${styles.pulse}`} />
        ))}
      </div>
      <div className={styles.contentGrid}>
        <div className={`${styles.skeletonPanel} ${styles.pulse}`} />
        <div className={`${styles.skeletonPanel} ${styles.pulse}`} />
      </div>
    </div>
  );
};

export const TableSkeleton = ({ columns = 4, rows = 5 }) => {
  return (
    <div className={styles.tableContainer}>
      <table className={styles.dataTable}>
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i}>
                <div className={`${styles.skeletonText} ${styles.pulse}`} style={{ width: '60%' }} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rIndex) => (
            <tr key={rIndex}>
              {Array.from({ length: columns }).map((_, cIndex) => (
                <td key={cIndex}>
                  <div className={`${styles.skeletonText} ${styles.pulse}`} style={{ width: cIndex === 0 ? '40%' : '80%' }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
