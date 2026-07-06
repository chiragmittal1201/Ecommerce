import React, { forwardRef, useState } from 'react';
import styles from './Input.module.scss';
import { Eye, EyeOff, Search } from 'lucide-react';

export const Input = forwardRef(
  (
    {
      label,
      error,
      helperText,
      startIcon,
      endIcon,
      type = 'text',
      className = '',
      required = false,
      disabled = false,
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || React.useId();
    
    const isPassword = type === 'password';
    const isSearch = type === 'search';
    
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
    
    const togglePassword = () => setShowPassword(!showPassword);

    const classNames = [
      styles.inputWrapper,
      error ? styles.hasError : '',
      disabled ? styles.isDisabled : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={classNames}>
        {label && (
          <label htmlFor={inputId} className={styles.label}>
            {label} {required && <span className={styles.required}>*</span>}
          </label>
        )}
        <div className={styles.inputContainer}>
          {isSearch && !startIcon && (
            <span className={styles.iconStart}>
              <Search size={18} />
            </span>
          )}
          {startIcon && !isSearch && (
            <span className={styles.iconStart}>{startIcon}</span>
          )}
          
          <input
            id={inputId}
            ref={ref}
            type={inputType}
            className={`${styles.input} ${
              startIcon || isSearch ? styles.hasStartIcon : ''
            } ${endIcon || isPassword ? styles.hasEndIcon : ''}`}
            disabled={disabled}
            required={required}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              className={styles.passwordToggle}
              onClick={togglePassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              disabled={disabled}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
          {endIcon && !isPassword && (
            <span className={styles.iconEnd}>{endIcon}</span>
          )}
        </div>
        
        {error && (
          <span id={`${inputId}-error`} className={styles.errorMessage} role="alert">
            {error}
          </span>
        )}
        {helperText && !error && (
          <span id={`${inputId}-helper`} className={styles.helperText}>
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
