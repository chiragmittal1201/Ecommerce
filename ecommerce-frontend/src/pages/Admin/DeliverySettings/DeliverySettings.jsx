import React, { useState, useEffect } from 'react';
import { adminDeliveryService } from '../../../services/adminDeliveryService';
import { 
  AdminPage, 
  PageHeader, 
  AdminCard, 
  StatCard, 
  StatusBadge,
  ConfirmModal
} from '../../../components/admin/ui';
import { Button, Select, EmptyState } from '../../../components/ui';
import { Spinner } from '../../../components/ui/Loader/Spinner';
import { 
  Truck, 
  Settings2, 
  Package, 
  ShieldCheck, 
  ShoppingCart,
  CheckCircle2,
  Key,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  Power
} from 'lucide-react';
import ProviderFormModal from './ProviderFormModal';
import styles from './DeliverySettings.module.scss';

const DeliverySettings = () => {
  const [settings, setSettings] = useState(null);
  const [providers, setProviders] = useState([]);
  const [adapters, setAdapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  const [providerToDelete, setProviderToDelete] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [settingsRes, providersRes, adaptersRes] = await Promise.all([
        adminDeliveryService.getSettings(),
        adminDeliveryService.getProviders(),
        adminDeliveryService.getAdapters()
      ]);

      if (settingsRes.success) setSettings(settingsRes.settings);
      if (providersRes.success) setProviders(providersRes.providers);
      if (adaptersRes.success) setAdapters(adaptersRes.adapters);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch delivery configuration.');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingsSave = async (key, value) => {
    try {
      const updatedSettings = { ...settings, [key]: value };
      const res = await adminDeliveryService.updateSettings(updatedSettings);
      if (res.success) {
        setSettings(res.settings);
      }
    } catch (err) {
      alert('Failed to update settings');
    }
  };

  const handleToggle = async (provider) => {
    try {
      const res = await adminDeliveryService.toggleProvider(provider._id, !provider.isEnabled);
      if (res.success) {
        fetchData();
      }
    } catch (err) {
      alert('Failed to toggle provider');
    }
  };

  const confirmDelete = async () => {
    if (!providerToDelete) return;
    try {
      const res = await adminDeliveryService.deleteProvider(providerToDelete._id);
      if (res.success) {
        fetchData();
      }
    } catch (err) {
      alert('Failed to delete provider');
    } finally {
      setProviderToDelete(null);
    }
  };

  if (loading && !settings) {
    return (
      <AdminPage>
        <PageHeader title="Delivery Management" subtitle="Configure providers, shipping methods, and routing." />
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Spinner size="lg" />
        </div>
      </AdminPage>
    );
  }

  if (error && !settings) {
    return (
      <AdminPage>
        <PageHeader title="Delivery Management" subtitle="Configure providers, shipping methods, and routing." />
        <EmptyState title="Error Loading Configuration" description={error} />
      </AdminPage>
    );
  }

  const configuredProviders = providers.length;
  const enabledProviders = providers.filter(p => p.isEnabled).length;

  return (
    <AdminPage>
      <PageHeader 
        title="Delivery Management" 
        subtitle="Configure courier providers, shipping methods, and routing rules." 
      />

      {/* Overview Cards */}
      <div className={styles.metricsGrid}>
        <StatCard title="Configured Providers" value={configuredProviders} icon={Truck} />
        <StatCard title="Active Providers" value={enabledProviders} icon={ShieldCheck} />
        <StatCard title="Shipping Methods" value="0" icon={Package} />
        <StatCard title="Routing Rules" value="0" icon={Settings2} />
      </div>

      {/* Workflow Diagram */}
      <div className={styles.section}>
        <AdminCard title="Delivery Engine Workflow">
          <div className={styles.workflowContainer}>
            <div className={styles.workflowStep}>
              <div className={styles.workflowIconWrapper}><ShoppingCart size={24} /></div>
              <div className={styles.workflowTitle}>Checkout</div>
              <div className={styles.workflowDesc}>Customer places order</div>
            </div>
            <div className={styles.workflowConnector} />
            <div className={styles.workflowStep}>
              <div className={styles.workflowIconWrapper}><Package size={24} /></div>
              <div className={styles.workflowTitle}>Shipping Method</div>
              <div className={styles.workflowDesc}>Standard, Express, etc.</div>
            </div>
            <div className={styles.workflowConnector} />
            <div className={styles.workflowStep}>
              <div className={styles.workflowIconWrapper}><Settings2 size={24} /></div>
              <div className={styles.workflowTitle}>Routing Rules</div>
              <div className={styles.workflowDesc}>Pin code & weight logic</div>
            </div>
            <div className={styles.workflowConnector} />
            <div className={styles.workflowStep}>
              <div className={styles.workflowIconWrapper}><Truck size={24} /></div>
              <div className={styles.workflowTitle}>Provider</div>
              <div className={styles.workflowDesc}>Delhivery, Shiprocket</div>
            </div>
            <div className={styles.workflowConnector} />
            <div className={styles.workflowStep}>
              <div className={styles.workflowIconWrapper}><CheckCircle2 size={24} /></div>
              <div className={styles.workflowTitle}>Shipment</div>
              <div className={styles.workflowDesc}>AWB generated</div>
            </div>
          </div>
        </AdminCard>
      </div>

      {/* Configured Providers Section */}
      <div className={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-4)' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Configured Providers</h2>
          <Button icon={Plus} onClick={() => { setEditingProvider(null); setIsModalOpen(true); }}>
            Add Provider
          </Button>
        </div>

        {providers.length === 0 ? (
          <EmptyState 
            title="No providers configured"
            description="Connect a delivery provider like Shiprocket or Delhivery to start automating your shipments."
            action={<Button icon={Plus} onClick={() => { setEditingProvider(null); setIsModalOpen(true); }}>Add First Provider</Button>}
          />
        ) : (
          <div className={styles.providersGrid}>
            {providers.map(provider => {
              const metadata = adapters.find(a => a.adapterKey === provider.adapterKey);
              const hasCredentials = Object.keys(provider.credentials || {}).length > 0;
              
              return (
                <div key={provider._id} className={styles.providerCard}>
                  <div className={styles.providerHeader}>
                    <div>
                      <div className={styles.providerTitle}>{provider.notes || metadata?.displayName || provider.adapterKey}</div>
                      <div className={styles.providerAdapter}>Adapter: {metadata ? metadata.displayName : provider.adapterKey}</div>
                    </div>
                    <StatusBadge status={provider.isEnabled ? 'Active' : 'Inactive'} variant={provider.isEnabled ? 'success' : 'neutral'} />
                  </div>
                  
                  <div className={styles.providerBody}>
                    <div className={styles.providerDescription}>
                      {metadata?.description || 'No description available for this adapter.'}
                    </div>
                    
                    <div className={`${styles.credentialStatus} ${hasCredentials ? styles.configured : styles.missing}`}>
                      <Key size={16} />
                      {hasCredentials ? 'Credentials Configured' : 'Credentials Missing'}
                    </div>
                  </div>
                  
                  <div className={styles.providerActions}>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleToggle(provider)}
                      style={{ color: provider.isEnabled ? 'var(--danger-main)' : 'var(--success-main)' }}
                    >
                      <Power size={16} style={{ marginRight: 6 }} />
                      {provider.isEnabled ? 'Disable' : 'Enable'}
                    </Button>
                    
                    <div className={styles.actionGroup}>
                      <Button variant="ghost" size="sm" onClick={() => { setEditingProvider(provider); setIsModalOpen(true); }}>
                        <Edit2 size={16} />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setProviderToDelete(provider)} style={{ color: 'var(--danger-main)' }}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* General Settings */}
      <div className={styles.section}>
        <AdminCard title="General Delivery Settings">
          <div className={styles.settingsForm}>
            <div className={styles.formGroup}>
              <label>Shipment Creation Trigger</label>
              <Select 
                value={settings?.shipmentTrigger || 'manual'} 
                onChange={(e) => handleSettingsSave('shipmentTrigger', e.target.value)}
              >
                <option value="manual">Manual (Admin creates manually)</option>
                <option value="after_order_confirmation">Automatic: After Order Confirmation (e.g. COD)</option>
                <option value="after_payment_verification">Automatic: After Payment Verification</option>
                <option value="after_packaging">Automatic: After Order marked as Packed</option>
              </Select>
              <div className={styles.helpText}>Determines when the Delivery Service automatically attempts to book a shipment.</div>
            </div>

            <div className={styles.formGroup}>
              <label>Fallback Provider</label>
              <Select
                value={settings?.fallbackProvider?._id || settings?.fallbackProvider || ''}
                onChange={(e) => handleSettingsSave('fallbackProvider', e.target.value || null)}
              >
                <option value="">None (Fail if no routing rule matches)</option>
                {providers.filter(p => p.isEnabled).map(p => (
                  <option key={p._id} value={p._id}>
                    {p.notes || p.adapterKey}
                  </option>
                ))}
              </Select>
              <div className={styles.helpText}>If no routing rule matches an order, the system will fall back to this provider.</div>
            </div>
          </div>
        </AdminCard>
      </div>

      {isModalOpen && (
        <ProviderFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          provider={editingProvider}
          adapters={adapters}
          onRefresh={fetchData}
          showSuccess={() => {}} // Could use toast here
          setError={(err) => alert(err)}
        />
      )}

      <ConfirmModal
        isOpen={!!providerToDelete}
        onClose={() => setProviderToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Provider"
        message={`Are you sure you want to delete this provider? This action cannot be undone.`}
        confirmText="Delete"
      />
    </AdminPage>
  );
};

export default DeliverySettings;
