import React from 'react';
import WorkflowDiagram from './components/WorkflowDiagram';
import { Truck, Package, Settings2, ShieldCheck, Box } from 'lucide-react';

const MetricCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
    <div className={`p-3 rounded-xl ${colorClass}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const OverviewTab = ({ providers }) => {
  const configuredProviders = providers.length;
  const enabledProviders = providers.filter(p => p.isEnabled).length;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Delivery Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            title="Configured Providers" 
            value={configuredProviders} 
            icon={Truck} 
            colorClass="bg-blue-50 text-blue-600" 
          />
          <MetricCard 
            title="Enabled Providers" 
            value={enabledProviders} 
            icon={ShieldCheck} 
            colorClass="bg-green-50 text-green-600" 
          />
          <MetricCard 
            title="Shipping Methods" 
            value="Not configured" 
            icon={Package} 
            colorClass="bg-orange-50 text-orange-600" 
          />
          <MetricCard 
            title="Routing Rules" 
            value="Not configured" 
            icon={Settings2} 
            colorClass="bg-purple-50 text-purple-600" 
          />
        </div>
      </div>

      <WorkflowDiagram />
    </div>
  );
};

export default OverviewTab;
