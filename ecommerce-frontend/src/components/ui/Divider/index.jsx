import React from 'react';
import styles from './Divider.module.scss';

export const Divider = ({
  orientation = 'horizontal',
  className = '',
  ...props
}) => {
  const classNames = [
    styles.divider,
    styles[orientation],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={classNames}
      {...props}
    />
  );
};

Divider.displayName = 'Divider';
