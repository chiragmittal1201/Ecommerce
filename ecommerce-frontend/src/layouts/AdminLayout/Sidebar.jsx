import React from 'react';
import { NavLink } from 'react-router-dom';
import { X, Store } from 'lucide-react';
import styles from './AdminLayout.module.scss';

const Sidebar = ({ navigation, isOpen, onClose }) => {
  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
      <div className={styles.sidebarHeader}>
        <div className={styles.brand}>
          <Store size={24} className={styles.brandIcon} />
          <span>Store Admin</span>
        </div>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close sidebar">
          <X size={20} />
        </button>
      </div>

      <nav className={styles.sidebarNav}>
        <ul>
          {navigation.map((item) => (
            <li key={item.route}>
              <NavLink 
                to={item.route} 
                end={item.route !== '/admin/products'}
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
                onClick={() => {
                  // Auto-close on mobile when a link is clicked
                  if (window.innerWidth <= 992) {
                    onClose();
                  }
                }}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
