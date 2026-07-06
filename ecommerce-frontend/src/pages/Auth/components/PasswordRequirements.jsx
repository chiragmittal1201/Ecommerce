import React from 'react';
import { Check, X } from 'lucide-react';
import styles from '../Auth.module.scss';

export const PasswordRequirements = ({ password }) => {
  const requirements = [
    { label: 'Minimum 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One number', met: /[0-9]/.test(password) },
    { label: 'One special character', met: /[^A-Za-z0-9]/.test(password) },
  ];

  if (!password) return null;

  return (
    <div className={styles.passwordReqs}>
      <ul className={styles.reqList}>
        {requirements.map((req, index) => (
          <li key={index} className={`${styles.reqItem} ${req.met ? styles.met : ''}`}>
            {req.met ? <Check size={12} /> : <X size={12} />}
            {req.label}
          </li>
        ))}
      </ul>
    </div>
  );
};
