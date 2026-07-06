import React from 'react';
import { Spinner } from './Spinner';
import styles from './Loader.module.scss';

export const ButtonLoader = ({ text, className = '', ...props }) => {
  return (
    <span className={`${styles.buttonLoader} ${className}`.trim()} {...props}>
      <Spinner size={16} />
      {text && <span>{text}</span>}
    </span>
  );
};
