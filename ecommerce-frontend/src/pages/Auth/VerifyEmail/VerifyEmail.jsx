import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { authService } from '../../../services/authService';
import { Button } from '../../../components/ui';
import styles from '../Auth.module.scss';

// status: 'loading' | 'success' | 'alreadyVerified' | 'error'

export const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');
  const hasAttempted = useRef(false);

  useEffect(() => {
    const verify = async () => {
      if (hasAttempted.current) return;
      hasAttempted.current = true;

      if (!token) {
        setStatus('error');
        return;
      }

      try {
        await authService.verifyEmail(token);
        setStatus('success');
      } catch (err) {
        const msg = (err.message || '').toLowerCase();
        if (msg.includes('already verified')) {
          setStatus('alreadyVerified');
        } else {
          setStatus('error');
        }
      }
    };

    verify();
  }, [token]);

  return (
    <div style={{ textAlign: 'center' }}>
      <div className={styles.header}>
        <h1 className="heading-xl">Email Verification</h1>
      </div>

      <div style={{ margin: '40px 0' }}>

        {/* ── LOADING ── */}
        {status === 'loading' && (
          <div>
            <div style={{
              display: 'inline-block',
              width: '48px',
              height: '48px',
              border: '4px solid var(--color-border)',
              borderTopColor: 'var(--color-primary)',
              borderRadius: '50%',
              animation: 'spin 0.9s linear infinite',
              marginBottom: '20px',
            }} />
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '16px' }}>
              Verifying your email...
            </p>
          </div>
        )}

        {/* ── SUCCESS ── */}
        {status === 'success' && (
          <div>
            <svg width="72" height="72" viewBox="0 0 24 24" fill="none"
              stroke="var(--color-success, #22c55e)" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"
              style={{ display: 'block', margin: '0 auto 20px' }}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="9 12 11 14 15 10" />
            </svg>
            <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '12px', color: 'var(--color-text)' }}>
              Email Verified Successfully
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '32px' }}>
              Your account has been verified successfully.<br />
              You can now sign in and start shopping.
            </p>
            <Link to={ROUTES.LOGIN} style={{ textDecoration: 'none' }}>
              <Button variant="primary" fullWidth>Go to Login</Button>
            </Link>
          </div>
        )}

        {/* ── ALREADY VERIFIED ── */}
        {status === 'alreadyVerified' && (
          <div>
            <svg width="72" height="72" viewBox="0 0 24 24" fill="none"
              stroke="var(--color-success, #22c55e)" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"
              style={{ display: 'block', margin: '0 auto 20px' }}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="9 12 11 14 15 10" />
            </svg>
            <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '12px', color: 'var(--color-text)' }}>
              Already Verified
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '32px' }}>
              Your email is already verified.
            </p>
            <Link to={ROUTES.LOGIN} style={{ textDecoration: 'none' }}>
              <Button variant="primary" fullWidth>Go to Login</Button>
            </Link>
          </div>
        )}

        {/* ── ERROR ── */}
        {status === 'error' && (
          <div>
            <svg width="72" height="72" viewBox="0 0 24 24" fill="none"
              stroke="var(--color-error, #ef4444)" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"
              style={{ display: 'block', margin: '0 auto 20px' }}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '12px', color: 'var(--color-text)' }}>
              Verification Failed
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '32px' }}>
              Verification link is invalid or has expired.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link to={ROUTES.REGISTER} style={{ textDecoration: 'none' }}>
                <Button variant="primary" fullWidth>Register Again</Button>
              </Link>
              <Link to={ROUTES.HOME} style={{ textDecoration: 'none' }}>
                <Button variant="outline" fullWidth>Back to Home</Button>
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
