import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { Input, Button, Checkbox } from '../../../components/ui';
import { PasswordRequirements } from '../components/PasswordRequirements';
import { authService } from '../../../services/authService';
import styles from '../Auth.module.scss';

export const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    terms: false
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (!formData.terms) {
      setError('You must agree to the Terms & Conditions');
      return;
    }

    setError('');
    setLoading(true);
    
    try {
      const userData = {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        phone: formData.mobile,
        password: formData.password
      };
      
      const response = await authService.signup(userData);
      
      // Both fresh signup (success: true) and resent-verification (emailResent: true)
      // direct the user to the email-sent page.
      navigate(`/email-sent?type=verify`);
    } catch (err) {
      setError(err.message || 'An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <h1 className="heading-xl">Create Account</h1>
        <p>Join us to get the best ecommerce experience</p>
      </div>

      <form onSubmit={handleRegister} className={styles.form}>
        <div className={styles.nameGrid}>
          <Input
            name="firstName"
            label="First Name"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="John"
            required
          />
          <Input
            name="lastName"
            label="Last Name"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Doe"
            required
          />
        </div>
        
        <Input
          name="email"
          label="Email Address"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
        />
        
        <Input
          name="mobile"
          label="Mobile Number"
          type="tel"
          value={formData.mobile}
          onChange={handleChange}
          placeholder="+1 234 567 890"
          required
        />
        
        <div>
          <Input
            name="password"
            label="Password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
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
          placeholder="Confirm your password"
          required
          error={error}
        />

        <Checkbox
          name="terms"
          label="I agree to the Terms & Conditions and Privacy Policy"
          checked={formData.terms}
          onChange={handleChange}
          required
        />

        <Button 
          type="submit" 
          variant="primary" 
          fullWidth 
          isLoading={loading}
          className={styles.submitBtn}
        >
          {loading ? 'Creating account...' : 'Create Account'}
        </Button>

        {error && (
          <div style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-sm)', textAlign: 'center', marginTop: 'var(--spacing-2)', lineHeight: 1.5 }}>
            {error}
          </div>
        )}
      </form>

      <div className={styles.footer}>
        Already have an account? <Link to={ROUTES.LOGIN}>Sign in</Link>
      </div>

    </div>
  );
};
