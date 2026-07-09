import React from 'react';
import { EmptyState } from '../../ui/EmptyState';
import styles from './AdminUI.module.scss';
import { TableSkeleton } from './Skeletons';

export const DataTable = ({ columns, data, loading, emptyMessage = "No records found.", keyExtractor }) => {
  if (loading) {
    return <TableSkeleton columns={columns.length} rows={5} />;
  }

  if (!data || data.length === 0) {
    return (
      <div className={styles.tableEmpty}>
        <EmptyState title={emptyMessage} />
      </div>
    );
  }

  return (
    <div className={styles.tableContainer}>
      <table className={styles.dataTable}>
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th key={index} style={{ width: col.width || 'auto' }} className={col.align ? styles[`align-${col.align}`] : ''}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr key={keyExtractor ? keyExtractor(row) : rowIndex}>
              {columns.map((col, colIndex) => (
                <td key={colIndex} className={col.align ? styles[`align-${col.align}`] : ''}>
                  {col.cell ? col.cell(row) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
