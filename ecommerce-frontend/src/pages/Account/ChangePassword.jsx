import React, { useState } from 'react';
import { Card, Input, Button } from '../../components/ui';
import { useCart } from '../../contexts/CartContext';
import { authService } from '../../services/authService';
import styles from './Account.module.scss';

export const ChangePassword = () => {
  const { showToast } = useCart();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    setLoading(true);
    
    try {
      const response = await authService.changePassword({ 
        currentPassword, 
        newPassword 
      });
      
      if (response.success) {
        showToast('Password changed successfully', 'success');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setError('');
      }
    } catch (err) {
      setError(err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageContent}>
      <h1 className="heading-3" style={{ marginBottom: '1.5rem' }}>Change Password</h1>

      <Card style={{ padding: '2rem', maxWidth: '600px' }}>
        <form onSubmit={handleSubmit} className={styles.passwordForm}>
          
          {error && <div className="text-danger" style={{ marginBottom: '1rem' }}>{error}</div>}

          <Input 
            label="Current Password" 
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required 
            placeholder="••••••••"
          />
          
          <Input 
            label="New Password" 
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required 
            placeholder="••••••••"
            helperText="Must be at least 8 characters long"
          />
          
          <Input 
            label="Confirm New Password" 
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required 
            placeholder="••••••••"
          />

          <Button 
            type="submit" 
            variant="primary" 
            isLoading={loading}
            style={{ marginTop: '1rem' }}
          >
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default ChangePassword;
