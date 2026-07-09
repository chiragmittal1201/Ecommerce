import React from 'react';
import { Radio } from '../../../components/ui';
import styles from '../Checkout.module.scss';

export const DeliveryMethod = ({ value, onChange, availableMethods = [] }) => {
  return (
    <div className={styles.section}>
      <h2>2. Delivery Method</h2>
      <div className={styles.radioGroup}>
        {availableMethods.length === 0 ? (
          <p className="text-gray-500 text-sm">No delivery methods available.</p>
        ) : (
          availableMethods.map((method) => (
            <label key={method._id} className={`${styles.radioCard} ${value === method._id ? styles.selected : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Radio 
                  name="deliveryMethod" 
                  value={method._id} 
                  label={<span style={{ fontWeight: 500 }}>{method.name}</span>}
                  checked={value === method._id} 
                  onChange={(e) => onChange(e.target.value)} 
                />
                <span className="body-sm color-text-secondary">
                  {method.estimatedDays?.min}-{method.estimatedDays?.max} Days
                  {method.rate?.amount > 0 ? ` (₹${method.rate.amount})` : ' (Free)'}
                </span>
              </div>
            </label>
          ))
        )}
      </div>
    </div>
  );
};
