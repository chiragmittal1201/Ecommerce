import React from 'react';
import { Outlet } from 'react-router-dom';
import styles from './BlankLayout.module.scss';

export const BlankLayout = () => {
  return (
    <div className={styles.blankWrapper}>
      <Outlet />
    </div>
  );
};

export default BlankLayout;
