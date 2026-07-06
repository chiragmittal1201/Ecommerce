import React, { useState } from 'react';
import styles from './Avatar.module.scss';
import { User } from 'lucide-react';

export const Avatar = ({
  src,
  alt = 'Avatar',
  initials,
  size = 'md',
  className = '',
  ...props
}) => {
  const [hasError, setHasError] = useState(false);

  const classNames = [
    styles.avatar,
    styles[`size-${size}`],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleError = () => {
    setHasError(true);
  };

  if (src && !hasError) {
    return (
      <div className={classNames} {...props}>
        <img src={src} alt={alt} className={styles.image} onError={handleError} />
      </div>
    );
  }

  if (initials) {
    return (
      <div className={classNames} {...props}>
        <span className={styles.initials}>
          {initials.slice(0, 2).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div className={classNames} {...props}>
      <User className={styles.icon} />
    </div>
  );
};

Avatar.displayName = 'Avatar';
