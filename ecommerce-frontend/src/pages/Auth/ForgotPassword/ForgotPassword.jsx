import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { Input, Button, Toast } from '../../../components/ui';
import { authService } from '../../../services/authService';
import styles from '../Auth.module.scss';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    
    setError('');
    setLoading(true);
    
    try {
      await authService.forgotPassword(email);
      
      setToastOpen(true);
      
      setTimeout(() => {
        navigate('/email-sent?type=reset');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <h1 className="heading-xl">Reset Password</h1>
        <p>Enter your email and we'll send you a password reset link</p>
      </div>

      <form onSubmit={handleForgotSubmit} className={styles.form}>
        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />
        
        <Button 
          type="submit" 
          variant="primary" 
          fullWidth 
          isLoading={loading}
          className={styles.submitBtn}
          disabled={toastOpen}
        >
          {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
        </Button>
        {error && <div style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-sm)', textAlign: 'center', marginTop: 'var(--spacing-2)' }}>{error}</div>}
      </form>

      <div className={styles.footer}>
        Remember your password? <Link to={ROUTES.LOGIN}>Back to Sign in</Link>
      </div>

      <Toast 
        isOpen={toastOpen}
        message="Reset link sent to your email"
        onClose={() => setToastOpen(false)}
        actionText=""
      />
    </div>
  );
};
