import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { Button } from '../../../components/ui';
import styles from '../Auth.module.scss';

export const EmailSent = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type'); // 'verify' or 'reset'

  const content = {
    verify: {
      title: "Check Your Email",
      description: "We've sent a verification link to your email address. Please click the link to verify your account and complete registration.",
      icon: (
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 16px auto', display: 'block' }}>
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
          <polyline points="22,6 12,13 2,6"></polyline>
        </svg>
      )
    },
    reset: {
      title: "Reset Link Sent",
      description: "We've sent a password reset link to your email address. Please check your inbox and click the link to set a new password.",
      icon: (
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 16px auto', display: 'block' }}>
          <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
        </svg>
      )
    }
  };

  const displayContent = content[type] || content.verify;

  return (
    <div style={{ textAlign: 'center' }}>
      {displayContent.icon}
      
      <div className={styles.header}>
        <h1 className="heading-xl">{displayContent.title}</h1>
        <p style={{ marginTop: '16px' }}>{displayContent.description}</p>
      </div>

      <div style={{ marginTop: '32px' }}>
        <Link to={ROUTES.LOGIN} style={{ textDecoration: 'none' }}>
          <Button variant="primary" fullWidth>
            Return to Login
          </Button>
        </Link>
      </div>

      <div className={styles.footer}>
        Didn't receive the email? Check your spam folder.
      </div>
    </div>
  );
};
