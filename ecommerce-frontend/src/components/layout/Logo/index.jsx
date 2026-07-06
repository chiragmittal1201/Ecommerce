import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { CONFIG } from '../../../constants/config';
import styles from './Logo.module.scss';

export const Logo = ({ className = '' }) => {
  return (
    <Link to={ROUTES.HOME} className={`${styles.logo} ${className}`.trim()}>
      <span className={styles.text}>{CONFIG.APP_NAME}</span>
    </Link>
  );
};
