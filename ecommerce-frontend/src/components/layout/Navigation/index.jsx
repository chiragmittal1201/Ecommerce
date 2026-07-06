import React from 'react';
import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import styles from './Navigation.module.scss';

export const Navigation = ({ className = '' }) => {
  const navItems = [
    { label: 'Home', path: ROUTES.HOME },
    { label: 'Shop', path: ROUTES.SHOP },
    { label: 'Blog', path: ROUTES.BLOG },
    { label: 'About', path: ROUTES.ABOUT },
    { label: 'Contact', path: ROUTES.CONTACT },
  ];

  return (
    <nav className={`${styles.navigation} ${className}`.trim()} aria-label="Main Navigation">
      <ul className={styles.navList}>
        {navItems.map((item) => (
          <li key={item.path} className={styles.navItem}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
