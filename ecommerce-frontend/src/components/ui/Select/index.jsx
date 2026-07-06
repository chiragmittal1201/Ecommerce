import React, { forwardRef } from 'react';
import styles from './Select.module.scss';
import { ChevronDown } from 'lucide-react';

export const Select = forwardRef(
  (
    {
      label,
      error,
      helperText,
      className = '',
      required = false,
      disabled = false,
      id,
      children,
      ...props
    },
    ref
  ) => {
    const selectId = id || React.useId();

    const classNames = [
      styles.selectWrapper,
      error ? styles.hasError : '',
      disabled ? styles.isDisabled : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={classNames}>
        {label && (
          <label htmlFor={selectId} className={styles.label}>
            {label} {required && <span className={styles.required}>*</span>}
          </label>
        )}
        
        <div className={styles.selectContainer}>
          <select
            id={selectId}
            ref={ref}
            className={styles.select}
            disabled={disabled}
            required={required}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${selectId}-error` : helperText ? `${selectId}-helper` : undefined
            }
            {...props}
          >
            {children}
          </select>
          <span className={styles.iconWrapper}>
            <ChevronDown size={18} />
          </span>
        </div>
        
        {error && (
          <span id={`${selectId}-error`} className={styles.errorMessage} role="alert">
            {error}
          </span>
        )}
        {helperText && !error && (
          <span id={`${selectId}-helper`} className={styles.helperText}>
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
