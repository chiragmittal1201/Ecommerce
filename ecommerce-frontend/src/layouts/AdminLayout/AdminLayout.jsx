import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import styles from './AdminLayout.module.scss';
import { ADMIN_NAVIGATION } from '../../constants/adminNavigation';

export const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className={styles.adminLayout}>
      <Sidebar 
        navigation={ADMIN_NAVIGATION} 
        isOpen={isSidebarOpen} 
        onClose={closeSidebar} 
      />
      
      {/* Overlay for mobile drawer */}
      {isSidebarOpen && (
        <div className={styles.overlay} onClick={closeSidebar} />
      )}

      <div className={styles.mainWrapper}>
        <Header onMenuClick={toggleSidebar} />
        <main className={styles.mainContent}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
