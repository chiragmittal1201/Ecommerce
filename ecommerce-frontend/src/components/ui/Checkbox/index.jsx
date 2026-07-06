import React, { forwardRef } from 'react';
import styles from './Checkbox.module.scss';
import { Check } from 'lucide-react';

export const Checkbox = forwardRef(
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
    const checkboxId = id || React.useId();

    const classNames = [
      styles.checkboxWrapper,
      disabled ? styles.isDisabled : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={classNames}>
        <div className={styles.checkboxContainer}>
          <input
            type="checkbox"
            id={checkboxId}
            ref={ref}
            className={styles.nativeInput}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${checkboxId}-error` : helperText ? `${checkboxId}-helper` : undefined
            }
            {...props}
          />
          <div className={`${styles.customCheckbox} ${error ? styles.hasError : ''}`}>
            <Check size={14} className={styles.checkIcon} strokeWidth={3} />
          </div>
          {label && (
            <label htmlFor={checkboxId} className={styles.label}>
              {label}
            </label>
          )}
        </div>
        
        {error && (
          <span id={`${checkboxId}-error`} className={styles.errorMessage} role="alert">
            {error}
          </span>
        )}
        {helperText && !error && (
          <span id={`${checkboxId}-helper`} className={styles.helperText}>
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
