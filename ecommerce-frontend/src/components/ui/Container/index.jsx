import React from 'react';
import styles from './Container.module.scss';

export const Container = ({ children, className = '', ...props }) => {
  return (
    <div className={`${styles.container} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
};

Container.displayName = 'Container';
