import React from 'react';
import { Radio } from '../../../components/ui';
import styles from '../Checkout.module.scss';

export const PaymentMethod = ({ value, onChange }) => {
  const paymentOptions = [
    { id: 'COD', label: 'Cash on Delivery' },
    { id: 'Card', label: 'Credit / Debit Card' },
    { id: 'UPI', label: 'UPI' },
    { id: 'NetBanking', label: 'Net Banking' }
  ];

  return (
    <div className={styles.section}>
      <h2>3. Payment Method</h2>
      <div className={styles.radioGroup}>
        {paymentOptions.map((option) => (
          <label 
            key={option.id}
            className={`${styles.radioCard} ${value === option.id ? styles.selected : ''}`}
          >
            <Radio 
              name="paymentMethod" 
              value={option.id} 
              label={<span style={{ fontWeight: 500 }}>{option.label}</span>}
              checked={value === option.id} 
              onChange={(e) => onChange(e.target.value)} 
            />
          </label>
        ))}
      </div>
    </div>
  );
};
