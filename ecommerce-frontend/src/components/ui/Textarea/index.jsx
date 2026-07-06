import React, { forwardRef } from 'react';
import styles from './Textarea.module.scss';

export const Textarea = forwardRef(
  (
    {
      label,
      error,
      helperText,
      className = '',
      required = false,
      disabled = false,
      id,
      rows = 4,
      ...props
    },
    ref
  ) => {
    const textareaId = id || React.useId();

    const classNames = [
      styles.textareaWrapper,
      error ? styles.hasError : '',
      disabled ? styles.isDisabled : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={classNames}>
        {label && (
          <label htmlFor={textareaId} className={styles.label}>
            {label} {required && <span className={styles.required}>*</span>}
          </label>
        )}
        
        <textarea
          id={textareaId}
          ref={ref}
          className={styles.textarea}
          disabled={disabled}
          required={required}
          rows={rows}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${textareaId}-error` : helperText ? `${textareaId}-helper` : undefined
          }
          {...props}
        />
        
        {error && (
          <span id={`${textareaId}-error`} className={styles.errorMessage} role="alert">
            {error}
          </span>
        )}
        {helperText && !error && (
          <span id={`${textareaId}-helper`} className={styles.helperText}>
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
