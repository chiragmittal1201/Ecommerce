import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { Input, Button, Toast } from '../../../components/ui';
import { PasswordRequirements } from '../components/PasswordRequirements';
import { authService } from '../../../services/authService';
import styles from '../Auth.module.scss';

export const ResetPassword = () => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toastOpen, setToastOpen] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const navigate = useNavigate();
  const { token } = useParams();

  if (isSuccess) {
    return (
      <div style={{ textAlign: 'center' }}>
        <div className={styles.header}>
          <h1 className="heading-xl">Password Updated</h1>
          <p style={{ marginTop: '16px' }}>Your password has been successfully updated.</p>
        </div>
        <div style={{ marginTop: '32px' }}>
          <Button variant="primary" fullWidth onClick={() => navigate(ROUTES.LOGIN)}>
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleReset = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    // Quick validation check
    const isStrong = formData.password.length >= 8 && 
                     /[A-Z]/.test(formData.password) && 
                     /[0-9]/.test(formData.password) && 
                     /[^A-Za-z0-9]/.test(formData.password);
                     
    if (!isStrong) {
      setError('Please ensure all password requirements are met');
      return;
    }

    setError('');
    setLoading(true);
    
    try {
      await authService.resetPassword(token, formData.password);
      setToastOpen(true);
      setIsSuccess(true);
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <h1 className="heading-xl">Set New Password</h1>
        <p>Your new password must be different to previously used passwords.</p>
      </div>

      <form onSubmit={handleReset} className={styles.form}>
        <div>
          <Input
            name="password"
            label="New Password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter new password"
            required
          />
          <PasswordRequirements password={formData.password} />
        </div>
        
        <Input
          name="confirmPassword"
          label="Confirm Password"
          type="password"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm new password"
          required
          error={error}
        />

        <Button 
          type="submit" 
          variant="primary" 
          fullWidth 
          isLoading={loading}
          className={styles.submitBtn}
          disabled={toastOpen}
        >
          {loading ? 'Updating password...' : 'Reset Password'}
        </Button>
      </form>
      
      <div className={styles.footer}>
        <Link to={ROUTES.LOGIN}>Back to Sign in</Link>
      </div>

      <Toast 
        isOpen={toastOpen}
        message="Password reset successfully!"
        onClose={() => setToastOpen(false)}
        actionText=""
      />
    </div>
  );
};
