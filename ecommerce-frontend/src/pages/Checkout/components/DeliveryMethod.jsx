import React from 'react';
import { Radio } from '../../../components/ui';
import styles from '../Checkout.module.scss';

export const DeliveryMethod = ({ value, onChange }) => {
  return (
    <div className={styles.section}>
      <h2>2. Delivery Method</h2>
      <div className={styles.radioGroup}>
        <label className={`${styles.radioCard} ${value === 'Standard' ? styles.selected : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Radio 
              name="deliveryMethod" 
              value="Standard" 
              label={<span style={{ fontWeight: 500 }}>Standard Delivery</span>}
              checked={value === 'Standard'} 
              onChange={(e) => onChange(e.target.value)} 
            />
            <span className="body-sm color-text-secondary">3-5 Business Days</span>
          </div>
        </label>
        
        <label className={`${styles.radioCard} ${value === 'Express' ? styles.selected : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Radio 
              name="deliveryMethod" 
              value="Express" 
              label={<span style={{ fontWeight: 500 }}>Express Delivery</span>}
              checked={value === 'Express'} 
              onChange={(e) => onChange(e.target.value)} 
            />
            <span className="body-sm color-text-secondary">1-2 Business Days (Extra ₹99)</span>
          </div>
        </label>
      </div>
    </div>
  );
};
