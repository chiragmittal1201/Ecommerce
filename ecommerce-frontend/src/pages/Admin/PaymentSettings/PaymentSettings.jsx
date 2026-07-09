import React, { useState, useEffect } from 'react';
import { adminPaymentService } from '../../../services/adminPaymentService';
import { Card, Input, Button, Spinner, Select } from '../../../components/ui';

export const PaymentSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await adminPaymentService.getPaymentSettings();
      if (res.success) {
        setSettings(res.settings);
      }
    } catch (err) {
      setError('Failed to fetch payment settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleProviderToggle = (providerName) => {
    setSettings(prev => ({
      ...prev,
      providers: {
        ...prev.providers,
        [providerName]: {
          ...prev.providers[providerName],
          isEnabled: !prev.providers[providerName].isEnabled
        }
      }
    }));
  };

  const handleProviderChange = (providerName, field, value) => {
    setSettings(prev => ({
      ...prev,
      providers: {
        ...prev.providers,
        [providerName]: {
          ...prev.providers[providerName],
          [field]: value
        }
      }
    }));
  };

  const handleMethodToggle = (method) => {
    setSettings(prev => {
      const methods = new Set(prev.enabledMethods || []);
      if (methods.has(method)) {
        methods.delete(method);
      } else {
        methods.add(method);
      }
      return { ...prev, enabledMethods: Array.from(methods) };
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      const payload = {
        activeProvider: settings.activeProvider,
        enabledMethods: settings.enabledMethods,
        providers: {
          cod: { isEnabled: settings.providers.cod.isEnabled },
          razorpay: {
            isEnabled: settings.providers.razorpay.isEnabled,
            keyId: settings.providers.razorpay.keyId,
            keySecret: settings.providers.razorpay.keySecret || '********' 
          },
          stripe: {
            isEnabled: settings.providers.stripe.isEnabled,
            publicKey: settings.providers.stripe.publicKey,
            secretKey: settings.providers.stripe.secretKey || '********'
          }
        }
      };

      const res = await adminPaymentService.updatePaymentSettings(payload);
      if (res.success) {
        setSuccess('Payment settings updated successfully.');
        fetchSettings(); // Refresh to ensure secrets are masked
      }
    } catch (err) {
      setError('Failed to save payment settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><Spinner size="lg" /></div>;
  }

  if (!settings) return <div>No settings found.</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="heading-lg">Payment Settings</h1>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {error && <div style={{ color: 'var(--color-error)', marginBottom: '1rem' }}>{error}</div>}
      {success && <div style={{ color: 'var(--color-success)', marginBottom: '1rem' }}>{success}</div>}

      <Card style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1.5rem' }}>General Settings</h2>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Active Payment Provider</label>
          <Select 
            value={settings.activeProvider}
            onChange={(e) => setSettings({ ...settings, activeProvider: e.target.value })}
            style={{ width: '100%', maxWidth: '300px' }}
          >
            <option value="cod">Cash on Delivery</option>
            <option value="razorpay">Razorpay</option>
            <option value="stripe">Stripe</option>
          </Select>
          <p className="body-sm color-text-secondary" style={{ marginTop: '0.5rem' }}>
            This provider will be used for all online payments during checkout.
          </p>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Enabled Payment Methods (UI Toggles)</label>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {['COD', 'Card', 'UPI', 'Net Banking', 'Wallet'].map(method => (
              <label key={method} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={(settings.enabledMethods || []).includes(method)}
                  onChange={() => handleMethodToggle(method)}
                />
                {method}
              </label>
            ))}
          </div>
        </div>
      </Card>

      <Card style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 className="heading-md" style={{ margin: 0 }}>Razorpay</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={settings.providers?.razorpay?.isEnabled || false}
              onChange={() => handleProviderToggle('razorpay')}
            />
            Enable Razorpay
          </label>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input 
            label="Key ID"
            value={settings.providers?.razorpay?.keyId || ''}
            onChange={(e) => handleProviderChange('razorpay', 'keyId', e.target.value)}
            disabled={!settings.providers?.razorpay?.isEnabled}
          />
          <Input 
            label="Key Secret (Encrypted)"
            type="password"
            placeholder={settings.providers?.razorpay?.encryptedSecret ? "******** (Already set)" : "Enter Key Secret"}
            value={settings.providers?.razorpay?.keySecret || ''}
            onChange={(e) => handleProviderChange('razorpay', 'keySecret', e.target.value)}
            disabled={!settings.providers?.razorpay?.isEnabled}
          />
        </div>
      </Card>

      <Card style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 className="heading-md" style={{ margin: 0 }}>Stripe</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={settings.providers?.stripe?.isEnabled || false}
              onChange={() => handleProviderToggle('stripe')}
            />
            Enable Stripe
          </label>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input 
            label="Publishable Key"
            value={settings.providers?.stripe?.publicKey || ''}
            onChange={(e) => handleProviderChange('stripe', 'publicKey', e.target.value)}
            disabled={!settings.providers?.stripe?.isEnabled}
          />
          <Input 
            label="Secret Key (Encrypted)"
            type="password"
            placeholder={settings.providers?.stripe?.encryptedSecret ? "******** (Already set)" : "Enter Secret Key"}
            value={settings.providers?.stripe?.secretKey || ''}
            onChange={(e) => handleProviderChange('stripe', 'secretKey', e.target.value)}
            disabled={!settings.providers?.stripe?.isEnabled}
          />
        </div>
      </Card>
      
      <Card style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 className="heading-md" style={{ margin: 0 }}>Cash on Delivery (COD)</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={settings.providers?.cod?.isEnabled || false}
              onChange={() => handleProviderToggle('cod')}
            />
            Enable COD
          </label>
        </div>
        <p className="body-sm color-text-secondary">
          When enabled, customers can choose to pay on delivery. Ensure 'COD' is also selected in the enabled methods above.
        </p>
      </Card>
    </div>
  );
};
