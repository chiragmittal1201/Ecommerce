import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, LogOut, User, Home } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../constants/routes';
import styles from './AdminLayout.module.scss';

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Simple breadcrumb derived from pathname
  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentPage = pathParts.length > 1 ? pathParts[1] : 'Dashboard';
  const formattedPageName = currentPage.charAt(0).toUpperCase() + currentPage.slice(1);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <button className={styles.menuBtn} onClick={onMenuClick} aria-label="Toggle menu">
          <Menu size={24} />
        </button>
        <div className={styles.breadcrumb}>
          Admin / <span className={styles.current}>{formattedPageName}</span>
        </div>
      </div>
      
      <div className={styles.headerRight}>
        <button 
          className={styles.viewStoreBtn} 
          onClick={() => navigate(ROUTES.HOME)} 
          title="View Store"
        >
          <Home size={20} />
          <span className={styles.viewStoreText}>View Store</span>
        </button>

        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            <User size={18} />
          </div>
          <span className={styles.userName}>{user?.name || 'Admin'}</span>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout} title="Logout">
          <LogOut size={20} />
          <span className={styles.logoutText}>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
