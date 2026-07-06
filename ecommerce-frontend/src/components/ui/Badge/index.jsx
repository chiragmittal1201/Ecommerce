import React from 'react';
import styles from './Badge.module.scss';

export const Badge = ({
  children,
  variant = 'default',
  className = '',
  ...props
}) => {
  const classNames = [
    styles.badge,
    styles[`variant-${variant}`],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classNames} {...props}>
      {children}
    </span>
  );
};

Badge.displayName = 'Badge';
