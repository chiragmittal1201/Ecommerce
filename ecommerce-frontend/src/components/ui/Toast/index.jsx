import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import styles from './Toast.module.scss';

export const Toast = ({ 
  isOpen, 
  message, 
  onClose, 
  duration = 3000, 
  actionText = "View Cart",
  actionLink = ROUTES.CART
}) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  if (!isOpen) return null;

  const content = (
    <div className={`${styles.toast} animate-in slide-in-from-bottom-5 fade-in duration-300`}>
      <div className={styles.icon}>
        <CheckCircle size={20} />
      </div>
      <div className={styles.message}>{message}</div>
      {actionText && (
        <Link to={actionLink} className={styles.action} onClick={onClose}>
          {actionText}
        </Link>
      )}
      <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );

  return createPortal(content, document.body);
};

Toast.displayName = 'Toast';
