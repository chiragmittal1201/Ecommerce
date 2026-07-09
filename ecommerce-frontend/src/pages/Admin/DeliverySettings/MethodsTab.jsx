import React from 'react';
import AdminEmptyState from './components/AdminEmptyState';
import { Package } from 'lucide-react';

const MethodsTab = ({ onRefresh, showSuccess, setError }) => {
  return (
    <AdminEmptyState
      icon={Package}
      title="Shipping Methods Coming Soon"
      description="Configure different shipping methods (e.g., Standard, Express, Overnight) and their corresponding rates. This feature is currently under development."
    />
  );
};

export default MethodsTab;
