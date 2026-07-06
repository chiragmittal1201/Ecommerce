import React from 'react';
import { Outlet } from 'react-router-dom';
import styles from './AuthLayout.module.scss';
import { Card } from '../../components/ui';

export const AuthLayout = () => {
  return (
    <div className={styles.authWrapper}>
      <div className={styles.authContainer}>
        <Card className={styles.authCard}>
          <Outlet />
        </Card>
      </div>
    </div>
  );
};

export default AuthLayout;
