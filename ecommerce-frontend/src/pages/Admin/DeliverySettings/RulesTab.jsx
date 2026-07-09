import React from 'react';
import AdminEmptyState from './components/AdminEmptyState';
import { Settings2 } from 'lucide-react';

const RulesTab = ({ providers, onRefresh, showSuccess, setError }) => {
  return (
    <AdminEmptyState
      icon={Settings2}
      title="Routing Rules Coming Soon"
      description="Create custom rules to automatically assign shipments to specific providers based on weight, destination pin code, or order value."
    />
  );
};

export default RulesTab;
