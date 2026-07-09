import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Heart, 
  MapPin, 
  User, 
  KeyRound, 
  LogOut,
  Shield
} from 'lucide-react';
import { Card } from '../../../components/ui';
import { useAuth } from '../../../contexts/AuthContext';
import { ROUTES } from '../../../constants/routes';
import styles from '../Account.module.scss';

export const AccountSidebar = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const navItems = [
    { path: ROUTES.ACCOUNT, label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { path: ROUTES.ACCOUNT_ORDERS, label: 'Orders', icon: ShoppingBag },
    { path: ROUTES.ACCOUNT_WISHLIST, label: 'Wishlist', icon: Heart },
    { path: ROUTES.ACCOUNT_ADDRESSES, label: 'Addresses', icon: MapPin },
    { path: ROUTES.ACCOUNT_PROFILE, label: 'Profile', icon: User },
    { path: ROUTES.ACCOUNT_PASSWORD, label: 'Change Password', icon: KeyRound },
  ];

  return (
    <Card className={styles.sidebarCard}>
      <h2 className={styles.sidebarTitle}>My Account</h2>
      <ul className={styles.navList}>
        {navItems.map(item => (
          <li key={item.path}>
            <NavLink 
              to={item.path}
              end={item.exact}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
        {user?.role === 'admin' && (
          <li>
            <NavLink 
              to={ROUTES.ADMIN}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              <Shield size={18} />
              <span>Admin Panel</span>
            </NavLink>
          </li>
        )}
        <li>
          <button className={styles.navItem} onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </li>
      </ul>
    </Card>
  );
};

