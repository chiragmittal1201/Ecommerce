import React, { useEffect } from 'react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Container, Spinner } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { ROUTES } from '../../constants/routes';
import styles from './Account.module.scss';
import { AccountSidebar } from './components/AccountSidebar';

export const AccountLayout = () => {
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Auth Guard
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate(ROUTES.LOGIN, { replace: true, state: { from: location.pathname } });
    }
  }, [loading, isAuthenticated, navigate, location.pathname]);

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <Spinner size="lg" />
        <p className="text-secondary">Loading your account...</p>
      </div>
    );
  }

  // If not loading but no user, we render nothing while the useEffect redirects
  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <motion.main 
      className={styles.accountPage}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Container>
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <AccountSidebar />
          </aside>
          <section className={styles.content}>
            <Outlet />
          </section>
        </div>
      </Container>
    </motion.main>
  );
};

export default AccountLayout;
