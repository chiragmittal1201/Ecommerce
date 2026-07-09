import React, { useState, useEffect } from 'react';
import { Input, Radio, Button, Spinner } from '../../../components/ui';
import { useAuth } from '../../../contexts/AuthContext';
import { addressService } from '../../../services/addressService';
import styles from '../Checkout.module.scss';

export const ShippingAddress = ({ value, onChange, saveToAddressBook, onSaveToAddressBookChange }) => {
  const { isAuthenticated } = useAuth();
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      addressService.getAddresses()
        .then(res => {
          if (res.success && res.addresses.length > 0) {
            setSavedAddresses(res.addresses);
            // Pre-select default address if none is currently selected
            if (!value || !value._id) {
              const defaultAddr = res.addresses.find(a => a.isDefault) || res.addresses[0];
              onChange(defaultAddr);
            }
          } else {
            setShowForm(true);
          }
        })
        .catch(err => {
          console.error("Failed to fetch addresses", err);
          setShowForm(true);
        })
        .finally(() => setLoading(false));
    } else {
      setShowForm(true);
    }
  }, [isAuthenticated]); // Only run on mount or auth change

  const handleChange = (e) => {
    const { name, value: inputValue } = e.target;
    onChange({ ...value, [name]: inputValue });
  };

  const handleSelectAddress = (addr) => {
    onChange(addr);
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className={styles.section}>
        <h2>1. Shipping Address</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '2rem 0' }}>
          <Spinner size="md" />
          <span className="color-text-secondary">Loading saved addresses...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: 0 }}>1. Shipping Address</h2>
        {savedAddresses.length > 0 && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => {
              if (showForm) {
                setShowForm(false);
                // Re-select the first saved address when cancelling form
                const defaultAddr = savedAddresses.find(a => a.isDefault) || savedAddresses[0];
                onChange(defaultAddr);
              } else {
                setShowForm(true);
                // Clear value for new address entry
                onChange({
                  fullName: '', mobile: '', email: '', addressLine1: '',
                  addressLine2: '', landmark: '', pincode: '', city: '', state: '', addressType: 'Home'
                });
              }
            }}
          >
            {showForm ? 'Use Saved Address' : 'Add New Address'}
          </Button>
        )}
      </div>

      {!showForm && savedAddresses.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {savedAddresses.map(addr => (
            <label 
              key={addr._id}
              className={`${styles.radioCard} ${value?._id === addr._id ? styles.selected : ''}`}
              style={{ display: 'block' }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <input 
                  type="radio" 
                  name="savedAddress" 
                  checked={value?._id === addr._id}
                  onChange={() => handleSelectAddress(addr)}
                  style={{ marginTop: '4px' }}
                />
                <div>
                  <div style={{ fontWeight: 500, marginBottom: '4px' }}>
                    {addr.fullName} <span className="color-text-secondary" style={{ fontSize: '0.85em' }}>({addr.addressType || 'Home'})</span>
                  </div>
                  <div className="color-text-secondary body-sm">
                    {addr.addressLine1}, {addr.addressLine2 ? `${addr.addressLine2}, ` : ''}
                    {addr.city}, {addr.state} {addr.postalCode || addr.pincode}
                  </div>
                  <div className="color-text-secondary body-sm" style={{ marginTop: '4px' }}>
                    Phone: {addr.phone || addr.mobile}
                  </div>
                </div>
              </div>
            </label>
          ))}
        </div>
      ) : (
        <div className={styles.addressGrid}>
          <Input 
            name="fullName" 
            label="Full Name" 
            value={value?.fullName || ''} 
            onChange={handleChange} 
            required 
          />
          <Input 
            name="mobile" 
            label="Mobile Number" 
            type="tel"
            value={value?.mobile || value?.phone || ''} 
            onChange={handleChange} 
            required 
          />
          <Input 
            name="email" 
            label="Email Address" 
            type="email"
            value={value?.email || ''} 
            onChange={handleChange} 
            required 
            className={styles.fullWidth}
          />
          <Input 
            name="addressLine1" 
            label="Address Line 1" 
            value={value?.addressLine1 || ''} 
            onChange={handleChange} 
            required 
            className={styles.fullWidth}
          />
          <Input 
            name="addressLine2" 
            label="Address Line 2 (Optional)" 
            value={value?.addressLine2 || ''} 
            onChange={handleChange} 
            className={styles.fullWidth}
          />
          <Input 
            name="landmark" 
            label="Landmark (Optional)" 
            value={value?.landmark || ''} 
            onChange={handleChange} 
          />
          <Input 
            name="pincode" 
            label="Pincode" 
            value={value?.pincode || value?.postalCode || ''} 
            onChange={handleChange} 
            required 
          />
          <Input 
            name="city" 
            label="City" 
            value={value?.city || ''} 
            onChange={handleChange} 
            required 
          />
          <Input 
            name="state" 
            label="State" 
            value={value?.state || ''} 
            onChange={handleChange} 
            required 
          />
          
          {/* ── Save to Address Book ── */}
          <div className={styles.fullWidth} style={{ marginTop: 'var(--spacing-2)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', cursor: 'pointer', userSelect: 'none' }}>
              <input
                type="checkbox"
                id="saveToAddressBook"
                checked={saveToAddressBook ?? true}
                onChange={(e) => onSaveToAddressBookChange?.(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: 'var(--color-primary)', cursor: 'pointer', flexShrink: 0 }}
              />
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Save this address to my Address Book
              </span>
            </label>
          </div>

          <div className={styles.fullWidth}>
            <label className="body-sm" style={{ fontWeight: 500, display: 'block', marginBottom: '8px' }}>
              Address Type
            </label>
            <div className={styles.addressTypeGroup}>
              <Radio 
                name="addressType" 
                label="Home" 
                value="Home"
                checked={(value?.addressType || 'Home') === 'Home'}
                onChange={handleChange}
              />
              <Radio 
                name="addressType" 
                label="Work" 
                value="Work"
                checked={value?.addressType === 'Work'}
                onChange={handleChange}
              />
              <Radio 
                name="addressType" 
                label="Other" 
                value="Other"
                checked={value?.addressType === 'Other'}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
