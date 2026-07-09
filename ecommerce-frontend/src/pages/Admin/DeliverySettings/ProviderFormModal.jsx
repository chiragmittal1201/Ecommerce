import React, { useState, useEffect } from 'react';
import { adminDeliveryService } from '../../../services/adminDeliveryService';
import { Modal, Button, Input, Select, Checkbox } from '../../../components/ui';

const ProviderFormModal = ({ isOpen, onClose, provider, adapters, onRefresh, showSuccess, setError }) => {
  const [formData, setFormData] = useState({
    adapterKey: '',
    isEnabled: true,
    notes: '',
    credentials: {}
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (provider) {
      setFormData({
        adapterKey: provider.adapterKey,
        isEnabled: provider.isEnabled,
        notes: provider.notes || '',
        credentials: provider.credentials || {}
      });
    } else if (adapters.length > 0) {
      setFormData(prev => ({ ...prev, adapterKey: adapters[0].adapterKey }));
    }
  }, [provider, adapters]);

  if (!isOpen) return null;

  const selectedAdapter = adapters.find(a => a.adapterKey === formData.adapterKey);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (provider) {
        const res = await adminDeliveryService.updateProvider(provider._id, formData);
        if (res.success) {
          showSuccess('Provider updated successfully');
          onRefresh();
          onClose();
        }
      } else {
        const res = await adminDeliveryService.createProvider(formData);
        if (res.success) {
          showSuccess('Provider created successfully');
          onRefresh();
          onClose();
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to save provider');
    } finally {
      setLoading(false);
    }
  };

  const handleCredentialChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      credentials: {
        ...prev.credentials,
        [key]: value
      }
    }));
  };

  const footer = (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-3)' }}>
      <Button variant="outline" onClick={onClose}>Cancel</Button>
      <Button onClick={handleSubmit} loading={loading}>
        {provider ? 'Save Changes' : 'Add Provider'}
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={provider ? 'Edit Provider Configuration' : 'Add Delivery Provider'}
      footer={footer}
      size="md"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-5)' }}>
        {!provider && (
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-2)', fontWeight: 500, fontSize: '0.875rem' }}>Delivery Service Adapter</label>
            <Select
              required
              value={formData.adapterKey}
              onChange={(e) => setFormData({ ...formData, adapterKey: e.target.value, credentials: {} })}
            >
              {adapters.map(a => (
                <option key={a.adapterKey} value={a.adapterKey}>{a.displayName}</option>
              ))}
            </Select>
            {selectedAdapter && <div style={{ marginTop: 'var(--spacing-2)', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{selectedAdapter.description}</div>}
          </div>
        )}

        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-2)', fontWeight: 500, fontSize: '0.875rem' }}>Provider Name / Notes</label>
          <Input
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="e.g. Shiprocket Production Account"
          />
        </div>

        <div style={{ padding: 'var(--spacing-4)', background: 'var(--surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <Checkbox
            label="Enable this provider"
            checked={formData.isEnabled}
            onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
          />
          <div style={{ marginLeft: '28px', marginTop: 'var(--spacing-1)', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Allow the delivery engine to route shipments here.
          </div>
        </div>

        {selectedAdapter && selectedAdapter.credentialsSchema.length > 0 && (
          <div style={{ paddingTop: 'var(--spacing-4)', borderTop: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--spacing-4)' }}>API Credentials</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
              {selectedAdapter.credentialsSchema.map((field) => (
                <div key={field.key}>
                  <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-2)', fontWeight: 500, fontSize: '0.875rem' }}>
                    <span>{field.label} {field.required && <span style={{ color: 'var(--danger-main)' }}>*</span>}</span>
                  </label>
                  <Input
                    type={field.type === 'password' ? 'password' : 'text'}
                    required={field.required}
                    value={formData.credentials[field.key] || ''}
                    onChange={(e) => handleCredentialChange(field.key, e.target.value)}
                    placeholder={field.type === 'password' && provider ? '••••••••••••' : `Enter ${field.label}`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
};

export default ProviderFormModal;
