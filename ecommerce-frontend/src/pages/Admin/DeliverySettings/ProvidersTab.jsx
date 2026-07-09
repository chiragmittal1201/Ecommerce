import React, { useState } from 'react';
import { adminDeliveryService } from '../../../services/adminDeliveryService';
import { Plus, Edit2, Trash2, Power, Truck, Key, AlertCircle, CheckCircle2 } from 'lucide-react';
import ProviderFormModal from './ProviderFormModal';
import AdminEmptyState from './components/AdminEmptyState';

const ProvidersTab = ({ providers, adapters, onRefresh, showSuccess, setError }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);

  const handleToggle = async (provider) => {
    try {
      const res = await adminDeliveryService.toggleProvider(provider._id, !provider.isEnabled);
      if (res.success) {
        showSuccess(`Provider ${provider.adapterKey} ${!provider.isEnabled ? 'enabled' : 'disabled'}`);
        onRefresh();
      }
    } catch (err) {
      setError('Failed to toggle provider');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this provider?')) return;
    try {
      const res = await adminDeliveryService.deleteProvider(id);
      if (res.success) {
        showSuccess('Provider deleted');
        onRefresh();
      }
    } catch (err) {
      setError('Failed to delete provider');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">Configured Providers</h2>
        <button
          onClick={() => { setEditingProvider(null); setIsModalOpen(true); }}
          className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Provider
        </button>
      </div>

      {providers.length === 0 ? (
        <AdminEmptyState
          icon={Truck}
          title="No providers configured"
          description="Connect a delivery provider like Shiprocket or Delhivery to start automating your shipments."
          action={
            <button
              onClick={() => { setEditingProvider(null); setIsModalOpen(true); }}
              className="bg-gray-900 hover:bg-gray-800 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors inline-flex items-center shadow-sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add First Provider
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map((provider) => {
            const metadata = adapters.find(a => a.adapterKey === provider.adapterKey);
            const hasCredentials = Object.keys(provider.credentials || {}).length > 0;
            
            return (
              <div key={provider._id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${provider.isEnabled ? 'bg-green-50' : 'bg-gray-50'}`}>
                      <Truck className={`w-5 h-5 ${provider.isEnabled ? 'text-green-600' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{provider.notes || metadata?.displayName || provider.adapterKey}</h3>
                      <p className="text-xs text-gray-500 font-medium">Adapter: {metadata ? metadata.displayName : provider.adapterKey}</p>
                    </div>
                  </div>
                  <div className={`px-2.5 py-1 text-xs font-medium rounded-full ${provider.isEnabled ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
                    {provider.isEnabled ? 'Active' : 'Inactive'}
                  </div>
                </div>

                <div className="mb-6">
                  <p className="text-sm text-gray-600 line-clamp-2 min-h-[40px]">
                    {metadata?.description || 'No description available for this adapter.'}
                  </p>
                </div>
                
                <div className="flex items-center gap-2 mb-6 text-sm">
                  <Key className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Credentials:</span>
                  {hasCredentials ? (
                    <span className="inline-flex items-center text-green-600 font-medium text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Configured
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-amber-600 font-medium text-xs">
                      <AlertCircle className="w-3.5 h-3.5 mr-1" /> Missing
                    </span>
                  )}
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-100">
                  <button
                    onClick={() => handleToggle(provider)}
                    className={`flex items-center text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${provider.isEnabled ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                  >
                    <Power className="w-4 h-4 mr-1.5" />
                    {provider.isEnabled ? 'Disable' : 'Enable'}
                  </button>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => { setEditingProvider(provider); setIsModalOpen(true); }}
                      className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Edit Provider"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(provider._id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Provider"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <ProviderFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          provider={editingProvider}
          adapters={adapters}
          onRefresh={onRefresh}
          showSuccess={showSuccess}
          setError={setError}
        />
      )}
    </div>
  );
};

export default ProvidersTab;
