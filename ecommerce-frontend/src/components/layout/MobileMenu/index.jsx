import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { ROUTES } from '../../../constants/routes';
import { Button } from '../../ui';
import { Logo } from '../Logo';
import { DURATION, EASE } from '../../../utils/motion';
import styles from './MobileMenu.module.scss';

export const MobileMenu = ({ isOpen, onClose }) => {
  const navItems = [
    { label: 'Home', path: ROUTES.HOME },
    { label: 'Shop', path: ROUTES.SHOP },
    { label: 'Blog', path: ROUTES.BLOG },
    { label: 'About', path: ROUTES.ABOUT },
    { label: 'Contact', path: ROUTES.CONTACT },
  ];

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.normal, ease: EASE.out }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.div
            className={styles.drawer}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: DURATION.normal, ease: EASE.out }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
          >
            <div className={styles.header}>
              <Logo />
              <Button
                variant="ghost"
                onClick={onClose}
                aria-label="Close menu"
                className={styles.closeButton}
              >
                <X size={24} />
              </Button>
            </div>

            <nav className={styles.nav}>
              <ul className={styles.navList}>
                {navItems.map((item) => (
                  <li key={item.path} className={styles.navItem}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `${styles.navLink} ${isActive ? styles.active : ''}`
                      }
                      onClick={onClose}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.footer}>
              <Button variant="primary" fullWidth onClick={onClose}>
                View Special Offers
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
