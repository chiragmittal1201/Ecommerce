import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { authService } from '../../services/authService';
import styles from './Account.module.scss';

export const Profile = () => {
  const { user, setUser } = useAuth();
  const { showToast } = useCart();

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
  });

  // Sync form state from the user object (which now has firstName/lastName
  // after the transformUser adapter fix in utils/adapters.js)
  useEffect(() => {
    if (user && !isEditing) {
      setFormData({
        firstName: user.firstName || '',
        lastName:  user.lastName  || '',
        phone:     user.phone     || '',
      });
    }
  }, [user, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setIsEditing(false);
    // useEffect will reset formData on next render because isEditing becomes false
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Backend accepts { name, phone } — combine firstName + lastName
      const name = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
      const response = await authService.updateProfile({
        name,
        phone: formData.phone.trim(),
      });

      if (response.success && response.updatedUser) {
        // transformUser (in adapters.js) will split name → firstName + lastName
        setUser(response.updatedUser);
        setIsEditing(false);
        showToast('Profile updated successfully', 'success');
      }
    } catch (err) {
      // Show both inline and toast for visibility
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  // Display values: use form data when editing, user data when reading
  const displayFirst = isEditing ? formData.firstName : (user.firstName || '');
  const displayLast  = isEditing ? formData.lastName  : (user.lastName  || '');
  const displayPhone = isEditing ? formData.phone      : (user.phone     || '');

  return (
    <div className={styles.pageContent}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 className="heading-3">My Profile</h1>
        {!isEditing && (
          <Button variant="outline" onClick={() => setIsEditing(true)}>Edit Profile</Button>
        )}
      </div>

      <Card style={{ padding: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <Input
              label="First Name"
              name="firstName"
              value={displayFirst}
              onChange={handleChange}
              readOnly={!isEditing}
              required={isEditing}
            />
            <Input
              label="Last Name"
              name="lastName"
              value={displayLast}
              onChange={handleChange}
              readOnly={!isEditing}
            />
            <Input
              label="Email Address"
              type="email"
              value={user.email || ''}
              readOnly
              disabled
              helperText="Email address cannot be changed."
            />
            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              value={displayPhone}
              onChange={handleChange}
              placeholder="No phone number added"
              readOnly={!isEditing}
            />
          </div>

          {isEditing && (
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <Button type="button" variant="outline" onClick={handleCancel} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isLoading}>
                Save Changes
              </Button>
            </div>
          )}
        </form>
      </Card>
    </div>
  );
};

export default Profile;
