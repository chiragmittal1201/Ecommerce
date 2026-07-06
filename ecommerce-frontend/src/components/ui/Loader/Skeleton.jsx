import React from 'react';
import styles from './Loader.module.scss';

export const Skeleton = ({ className = '', width, height, borderRadius, ...props }) => {
  const customStyles = {
    ...(width && { width }),
    ...(height && { height }),
    ...(borderRadius && { borderRadius }),
  };

  return (
    <div 
      className={`${styles.skeleton} ${className}`.trim()} 
      style={customStyles}
      aria-hidden="true"
      {...props} 
    />
  );
};
