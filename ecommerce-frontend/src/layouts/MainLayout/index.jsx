import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Container, Toast } from '../../components/ui';
import { Header, Footer, BackToTop } from '../../components/layout';
import { useCart } from '../../contexts/CartContext';
import styles from './MainLayout.module.scss';

export const MainLayout = () => {
  const { pathname } = useLocation();
  const { toastConfig, closeToast } = useCart();

  // Scroll Restoration: Automatically scroll to top when route changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  }, [pathname]);

  return (
    <div className={styles.pageWrapper}>
      <Header />
      <Container className={styles.container}>
        <main className={styles.mainContent}>
          <Outlet />
        </main>
      </Container>
      <Footer />
      <BackToTop />
      
      <Toast 
        isOpen={toastConfig.isOpen} 
        message={toastConfig.message} 
        actionText={toastConfig.actionText}
        actionLink={toastConfig.actionLink}
        onClose={closeToast} 
      />
    </div>
  );
};

export default MainLayout;
