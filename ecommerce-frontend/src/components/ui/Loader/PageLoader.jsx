import React from 'react';
import { Spinner } from './Spinner';
import styles from './Loader.module.scss';

export const PageLoader = ({ text = 'Loading...', className = '', ...props }) => {
  return (
    <div className={`${styles.pageLoader} ${className}`.trim()} {...props}>
      <Spinner size={40} className={styles.pageLoaderSpinner} />
      {text && <p className={styles.pageLoaderText}>{text}</p>}
    </div>
  );
};
