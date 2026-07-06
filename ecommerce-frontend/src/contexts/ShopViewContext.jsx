import React, { createContext, useContext, useState } from 'react';

const ShopViewContext = createContext();

export const useShopView = () => {
  const context = useContext(ShopViewContext);
  if (!context) {
    throw new Error('useShopView must be used within a ShopViewProvider');
  }
  return context;
};

export const ShopViewProvider = ({ children }) => {
  const [view, setView] = useState('grid'); // 'grid' | 'list'

  const value = {
    view,
    setView
  };

  return (
    <ShopViewContext.Provider value={value}>
      {children}
    </ShopViewContext.Provider>
  );
};
