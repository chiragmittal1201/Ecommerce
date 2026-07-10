import React, { useState, useEffect } from 'react';
import { Minus, Plus } from 'lucide-react';
import styles from './ProductQuantity.module.scss';

/**
 * ProductQuantity — Supports both controlled and uncontrolled modes.
 *
 * Controlled (used in Cart):   pass `value` + `onChange`
 * Uncontrolled (used in PDP):  pass `initialValue` + `onChange`
 *
 * When `value` prop is provided, the component tracks it via useEffect
 * so the cart can drive quantity from outside (after a backend update).
 */
export const ProductQuantity = ({
  initialValue = 1,
  value,              // controlled mode: set from outside (e.g. CartContext)
  min = 1,
  max = 99,
  onChange,
  onRemove,
  disabled = false,
  className = '',
}) => {
  const isControlled = value !== undefined;
  const [quantity, setQuantity] = useState(isControlled ? value : initialValue);

  // Sync controlled value when parent updates it (e.g. after rollback)
  useEffect(() => {
    if (isControlled) {
      setQuantity(value);
    }
  }, [value, isControlled]);

  const applyChange = (newVal) => {
    if (newVal < min || newVal > max || disabled) return;
    if (!isControlled) {
      setQuantity(newVal);
    }
    onChange?.(newVal);
  };

  const handleDecrease = () => {
    if (quantity <= min && onRemove) {
      onRemove();
    } else {
      applyChange(quantity - 1);
    }
  };
  const handleIncrease = () => applyChange(quantity + 1);

  const handleInputChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) applyChange(val);
  };

  return (
    <div className={`${styles.quantityWrapper} ${disabled ? styles.disabled : ''} ${className}`}>
      <button
        type="button"
        className={styles.controlBtn}
        onClick={handleDecrease}
        disabled={disabled || (quantity <= min && !onRemove)}
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>

      <input
        type="number"
        className={styles.input}
        value={quantity}
        onChange={handleInputChange}
        disabled={disabled}
        min={min}
        max={max}
        aria-label="Quantity"
      />

      <button
        type="button"
        className={styles.controlBtn}
        onClick={handleIncrease}
        disabled={disabled || quantity >= max}
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
};
