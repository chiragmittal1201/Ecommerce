import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { Input, Button, Checkbox } from '../../../components/ui';
import styles from '../Auth.module.scss';
import { useAuth } from '../../../contexts/AuthContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, loading: authLoading } = useAuth();

  React.useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(ROUTES.HOME, { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    setError('');
    setLoading(true);
    
    try {
      // Backend expects emailOrPhone for local authentication
      await login({ emailOrPhone: email, password });
      
      const redirectTo = location.state?.from || ROUTES.HOME;
      navigate(redirectTo);
    } catch (err) {
      if (err.message && err.message.includes('verify email')) {
        setError("Your account isn't verified yet. Please check your inbox and click the verification link.");
      } else {
        setError(err.message || 'Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // UI only
  };

  return (
    <div>
      <div className={styles.header}>
        <h1 className="heading-xl">Welcome back</h1>
        <p>Enter your details to access your account</p>
      </div>

      <form onSubmit={handleLogin} className={styles.form}>
        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />
        
        <div>
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            error={error}
          />
          <Link to={ROUTES.FORGOT_PASSWORD} className={styles.forgotPasswordLink}>
            Forgot password?
          </Link>
        </div>

        <Checkbox
          label="Remember me for 30 days"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
        />

        <Button 
          type="submit" 
          variant="primary" 
          fullWidth 
          isLoading={loading}
          className={styles.submitBtn}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <div className={styles.divider}>or</div>

      <Button 
        variant="outline" 
        fullWidth 
        onClick={handleGoogleLogin}
        leftIcon={
          <svg className={styles.googleIcon} viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
        }
      >
        Continue with Google
      </Button>

      <div className={styles.footer}>
        Don't have an account? <Link to={ROUTES.REGISTER}>Sign up</Link>
      </div>
    </div>
  );
};
