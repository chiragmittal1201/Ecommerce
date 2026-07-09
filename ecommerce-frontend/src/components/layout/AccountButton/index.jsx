import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Settings, Shield } from 'lucide-react';
import { ROUTES } from '../../../constants/routes';
import styles from './AccountButton.module.scss';
import { Button } from '../../ui';
import { useAuth } from '../../../contexts/AuthContext';

export const AccountButton = ({ className = '' }) => {
  const { isAuthenticated, user, logout, loading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate(ROUTES.HOME);
  };

  if (loading) {
    return <div className={`${styles.avatar} ${styles.loading} ${className}`.trim()} />;
  }

  if (isAuthenticated && user) {
    const nameStr = user.firstName || user.name || 'User';
    const initials = nameStr.charAt(0).toUpperCase();
    const displayName = user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : nameStr;
    
    return (
      <div className={`${styles.accountDropdownContainer} ${className}`.trim()} ref={dropdownRef}>
        <button 
          className={styles.avatarButton} 
          onClick={() => setIsOpen(!isOpen)}
          aria-label="User menu"
        >
          <div className={styles.avatar}>{initials}</div>
        </button>
        
        {isOpen && (
          <div className={styles.dropdownMenu}>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{displayName}</span>
              <span className={styles.userEmail}>{user.email || 'user@example.com'}</span>
            </div>
            <div className={styles.divider} />
            <Link to={ROUTES.ACCOUNT} className={styles.menuItem} onClick={() => setIsOpen(false)}>
              <Settings size={16} />
              <span>Account Settings</span>
            </Link>
            
            {user?.role === 'admin' && (
              <Link to={ROUTES.ADMIN} className={styles.menuItem} onClick={() => setIsOpen(false)}>
                <Shield size={16} />
                <span>Admin Panel</span>
              </Link>
            )}

            <button className={styles.menuItem} onClick={handleLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`${styles.authButtons} ${className}`.trim()}>
      <Link to={ROUTES.LOGIN} tabIndex={-1}>
        <Button variant="ghost" size="sm">
          Login
        </Button>
      </Link>
      <Link to={ROUTES.REGISTER} tabIndex={-1}>
        <Button variant="primary" size="sm">
          Register
        </Button>
      </Link>
    </div>
  );
};
