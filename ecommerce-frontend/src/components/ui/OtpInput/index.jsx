import React, { useState, useRef, useEffect } from 'react';
import styles from './OtpInput.module.scss';

export const OtpInput = ({ length = 6, value, onChange, error }) => {
  const [otp, setOtp] = useState(new Array(length).fill(''));
  const inputRefs = useRef([]);

  useEffect(() => {
    if (value && typeof value === 'string') {
      const valueArr = value.split('').slice(0, length);
      const newOtp = [...new Array(length).fill('')].map((_, i) => valueArr[i] || '');
      setOtp(newOtp);
    }
  }, [value, length]);

  const triggerChange = (newOtp) => {
    onChange?.(newOtp.join(''));
  };

  const handleChange = (e, index) => {
    const val = e.target.value;
    if (isNaN(val)) return;

    const newOtp = [...otp];
    // Allow only the last entered character if multiple are somehow typed
    newOtp[index] = val.substring(val.length - 1);
    setOtp(newOtp);
    triggerChange(newOtp);

    // Auto focus next
    if (val && index < length - 1 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      // Move to previous on backspace if current is empty
      inputRefs.current[index - 1].focus();
    }
    
    if (e.key === 'ArrowLeft' && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1].focus();
    }
    
    if (e.key === 'ArrowRight' && index < length - 1 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, length).split('');
    if (pastedData.some(char => isNaN(char))) return;

    const newOtp = [...otp];
    pastedData.forEach((char, i) => {
      newOtp[i] = char;
    });
    setOtp(newOtp);
    triggerChange(newOtp);

    // Focus last filled or next empty
    const focusIndex = Math.min(pastedData.length, length - 1);
    inputRefs.current[focusIndex].focus();
  };

  return (
    <div className={styles.otpContainer}>
      <div className={styles.inputsWrapper} onPaste={handlePaste}>
        {otp.map((digit, index) => (
          <input
            key={index}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            ref={el => inputRefs.current[index] = el}
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`${styles.otpInput} ${error ? styles.hasError : ''}`}
            aria-label={`Digit ${index + 1}`}
          />
        ))}
      </div>
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
};
