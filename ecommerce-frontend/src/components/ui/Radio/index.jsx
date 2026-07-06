import React, { forwardRef } from 'react';
import styles from './Radio.module.scss';

export const Radio = forwardRef(
  (
    {
      label,
      error,
      helperText,
      className = '',
      disabled = false,
      id,
      ...props
    },
    ref
  ) => {
    const radioId = id || React.useId();

    const classNames = [
      styles.radioWrapper,
      disabled ? styles.isDisabled : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={classNames}>
        <div className={styles.radioContainer}>
          <input
            type="radio"
            id={radioId}
            ref={ref}
            className={styles.nativeInput}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${radioId}-error` : helperText ? `${radioId}-helper` : undefined
            }
            {...props}
          />
          <div className={`${styles.customRadio} ${error ? styles.hasError : ''}`}>
            <div className={styles.radioDot} />
          </div>
          {label && (
            <label htmlFor={radioId} className={styles.label}>
              {label}
            </label>
          )}
        </div>
        
        {error && (
          <span id={`${radioId}-error`} className={styles.errorMessage} role="alert">
            {error}
          </span>
        )}
        {helperText && !error && (
          <span id={`${radioId}-helper`} className={styles.helperText}>
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Radio.displayName = 'Radio';
