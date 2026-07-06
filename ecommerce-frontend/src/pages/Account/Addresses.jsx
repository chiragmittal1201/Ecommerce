import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Trash2, Edit2, ArrowLeft, Star } from 'lucide-react';
import { Card, EmptyState, Button, Input, Spinner, Select, Checkbox } from '../../components/ui';
import { useCart } from '../../contexts/CartContext';
import { addressService } from '../../services/addressService';
import styles from './Account.module.scss';

export const Addresses = () => {
  const { showToast } = useCart();
  
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // View Modes: 'LIST', 'ADD', 'EDIT'
  const [viewMode, setViewMode] = useState('LIST');
  const [currentAddress, setCurrentAddress] = useState(null);
  
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    addressType: 'Home',
    isDefault: false
  });
  
  const [formLoading, setFormLoading] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await addressService.getAddresses();
      if (response.success) {
        setAddresses(response.addresses);
      }
    } catch (error) {
      showToast(error.message || 'Failed to fetch addresses', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleAddNew = () => {
    setFormData({
      fullName: '',
      phone: '',
      addressLine1: '',
      addressLine2: '',
      landmark: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      addressType: 'Home',
      isDefault: addresses.length === 0
    });
    setViewMode('ADD');
  };

  const handleEdit = (address) => {
    setFormData({
      fullName: address.fullName || '',
      phone: address.phone || '',
      addressLine1: address.addressLine1 || '',
      addressLine2: address.addressLine2 || '',
      landmark: address.landmark || '',
      city: address.city || '',
      state: address.state || '',
      postalCode: address.postalCode || '',
      country: address.country || 'India',
      addressType: address.addressType || 'Home',
      isDefault: address.isDefault || false
    });
    setCurrentAddress(address);
    setViewMode('EDIT');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;
    
    try {
      const response = await addressService.deleteAddress(id);
      if (response.success) {
        showToast('Address deleted successfully', 'success');
        fetchAddresses();
      }
    } catch (error) {
      showToast(error.message || 'Failed to delete address', 'error');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      const addressToUpdate = addresses.find(a => a._id === id);
      if (!addressToUpdate) return;

      // Send only editable fields — never raw Mongo metadata (_id, user, __v, etc.)
      const editablePayload = {
        fullName:     addressToUpdate.fullName,
        phone:        addressToUpdate.phone,
        addressLine1: addressToUpdate.addressLine1,
        addressLine2: addressToUpdate.addressLine2 || '',
        landmark:     addressToUpdate.landmark     || '',
        city:         addressToUpdate.city,
        state:        addressToUpdate.state,
        country:      addressToUpdate.country      || 'India',
        postalCode:   addressToUpdate.postalCode,
        addressType:  addressToUpdate.addressType  || 'Home',
        isDefault:    true,
      };

      const response = await addressService.updateAddress(id, editablePayload);
      if (response.success) {
        showToast('Default address updated', 'success');
        fetchAddresses();
      }
    } catch (error) {
      showToast(error.message || 'Failed to set default address', 'error');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Auto populate PIN Code
  useEffect(() => {
    const fetchPinDetails = async () => {
      if (formData.postalCode.length === 6 && /^[1-9][0-9]{5}$/.test(formData.postalCode)) {
        setPinLoading(true);
        try {
          const res = await fetch(`https://api.postalpincode.in/pincode/${formData.postalCode}`);
          const data = await res.json();
          if (data && data[0] && data[0].Status === 'Success') {
            const postOffice = data[0].PostOffice[0];
            setFormData(prev => ({
              ...prev,
              city: postOffice.District || postOffice.Block || prev.city,
              state: postOffice.State || prev.state
            }));
          }
        } catch (err) {
          console.error('Failed to fetch PIN code details', err);
        } finally {
          setPinLoading(false);
        }
      }
    };
    
    // Simple debounce
    const timeoutId = setTimeout(fetchPinDetails, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.postalCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    
    try {
      if (viewMode === 'ADD') {
        const response = await addressService.createAddress(formData);
        if (response.success) {
          showToast('Address added successfully', 'success');
          setViewMode('LIST');
          setFormData({
            fullName: '', phone: '', addressLine1: '', addressLine2: '',
            landmark: '', city: '', state: '', postalCode: '',
            country: 'India', addressType: 'Home', isDefault: false
          });
          fetchAddresses();
        }
      } else if (viewMode === 'EDIT') {
        const response = await addressService.updateAddress(currentAddress._id, formData);
        if (response.success) {
          showToast('Address updated successfully', 'success');
          setViewMode('LIST');
          setFormData({
            fullName: '', phone: '', addressLine1: '', addressLine2: '',
            landmark: '', city: '', state: '', postalCode: '',
            country: 'India', addressType: 'Home', isDefault: false
          });
          fetchAddresses();
        }
      }
    } catch (error) {
      showToast(error.message || 'Failed to save address', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading && viewMode === 'LIST') {
    return (
      <div className={styles.loadingState}>
        <Spinner size="lg" />
        <p className="text-secondary">Loading addresses...</p>
      </div>
    );
  }

  return (
    <div className={styles.pageContent}>
      {viewMode === 'LIST' ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h1 className="heading-3">My Addresses</h1>
            {addresses.length > 0 && (
              <Button variant="primary" leftIcon={<Plus size={16} />} onClick={handleAddNew}>
                Add Address
              </Button>
            )}
          </div>
          
          {addresses.length === 0 ? (
            <Card style={{ padding: '2rem' }}>
              <EmptyState 
                title="No addresses saved"
                description="Add a shipping address to checkout faster."
                illustration={<MapPin size={48} strokeWidth={1} color="var(--text-tertiary)" />}
                action={
                  <Button variant="primary" leftIcon={<Plus size={16} />} onClick={handleAddNew}>
                    Add Address
                  </Button>
                }
              />
            </Card>
          ) : (
            <div className={styles.addressesGrid}>
              {addresses.map((address) => (
                <Card key={address._id} className={styles.addressCard} style={{ padding: '1.5rem', position: 'relative' }}>
                  {address.isDefault && (
                    <div style={{ 
                      position: 'absolute', top: '1rem', right: '1rem', 
                      backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', 
                      padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' 
                    }}>
                      DEFAULT
                    </div>
                  )}
                  <h3 style={{ marginBottom: '0.5rem', fontSize: '1.125rem' }}>{address.fullName}</h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>{address.addressType}</p>
                  
                  <div style={{ fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
                    <p>{address.addressLine1}</p>
                    {address.addressLine2 && <p>{address.addressLine2}</p>}
                    <p>{address.city}, {address.state} {address.postalCode}</p>
                    <p>{address.country}</p>
                    <p style={{ marginTop: '0.5rem' }}>Phone: {address.phone}</p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(address)} leftIcon={<Edit2 size={14} />}>
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(address._id)} leftIcon={<Trash2 size={14} />}>
                      Delete
                    </Button>
                    {!address.isDefault && (
                      <Button variant="ghost" size="sm" onClick={() => handleSetDefault(address._id)} leftIcon={<Star size={14} />}>
                        Set Default
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
            <Button variant="ghost" onClick={() => setViewMode('LIST')} style={{ padding: '0.5rem' }}>
              <ArrowLeft size={20} />
            </Button>
            <h1 className="heading-3">{viewMode === 'ADD' ? 'Add New Address' : 'Edit Address'}</h1>
          </div>
          
          <Card style={{ padding: '2rem' }}>
            <form onSubmit={handleSubmit} className={styles.formGrid}>
              <Input 
                label="Full Name" 
                name="fullName" 
                value={formData.fullName} 
                onChange={handleChange} 
                required 
              />
              <Input 
                label="Phone Number" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange} 
                required 
                type="tel"
                helperText="10-digit Indian phone number"
              />
              <Input 
                label="Postal Code" 
                name="postalCode" 
                value={formData.postalCode} 
                onChange={handleChange} 
                required 
                maxLength={6}
                helperText={pinLoading ? 'Fetching location...' : '6-digit PIN code'}
              />
              <Input 
                label="City" 
                name="city" 
                value={formData.city} 
                onChange={handleChange} 
                required 
              />
              <Input 
                label="State" 
                name="state" 
                value={formData.state} 
                onChange={handleChange} 
                required 
              />
              <Input 
                label="Country" 
                name="country" 
                value={formData.country} 
                onChange={handleChange} 
                required 
                readOnly
              />
              
              <div style={{ gridColumn: '1 / -1' }}>
                <Input 
                  label="Address Line 1" 
                  name="addressLine1" 
                  value={formData.addressLine1} 
                  onChange={handleChange} 
                  required 
                  placeholder="Street address, company name, c/o"
                />
              </div>
              
              <div style={{ gridColumn: '1 / -1' }}>
                <Input 
                  label="Address Line 2 (Optional)" 
                  name="addressLine2" 
                  value={formData.addressLine2} 
                  onChange={handleChange} 
                  placeholder="Apartment, suite, unit, building, floor, etc."
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <Input 
                  label="Landmark (Optional)" 
                  name="landmark" 
                  value={formData.landmark} 
                  onChange={handleChange} 
                />
              </div>
              
              <Select 
                label="Address Type" 
                name="addressType" 
                value={formData.addressType} 
                onChange={handleChange}
                options={[
                  { value: 'Home', label: 'Home' },
                  { value: 'Work', label: 'Work' },
                  { value: 'Other', label: 'Other' }
                ]}
              />

              <div style={{ display: 'flex', alignItems: 'center', gridColumn: '1 / -1', marginTop: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    name="isDefault" 
                    checked={formData.isDefault} 
                    onChange={handleChange}
                    disabled={addresses.length === 0 && viewMode === 'ADD'} // Force true if it's the first address
                  />
                  <span>Set as default address</span>
                </label>
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <Button type="button" variant="outline" onClick={() => setViewMode('LIST')} disabled={formLoading}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={formLoading}>
                  Save Address
                </Button>
              </div>
            </form>
          </Card>
        </>
      )}
    </div>
  );
};

export default Addresses;
