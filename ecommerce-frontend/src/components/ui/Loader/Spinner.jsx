import React from 'react';
import { Loader2 } from 'lucide-react';
import styles from './Loader.module.scss';

export const Spinner = ({ size = 24, className = '', ...props }) => {
  return (
    <Loader2 
      size={size} 
      className={`${styles.spinner} ${className}`.trim()} 
      {...props} 
    />
  );
};
