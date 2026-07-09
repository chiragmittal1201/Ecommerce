import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Container, Button } from '../../../components/ui';
import { ROUTES } from '../../../constants/routes';
import styles from './Forbidden.module.scss';

export const Forbidden = () => {
  const navigate = useNavigate();

  return (
    <Container className={styles.forbiddenContainer}>
      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          <ShieldAlert size={64} />
        </div>
        <h1>403 Access Denied</h1>
        <p>You don't have permission to access this page.</p>
        <div className={styles.actions}>
          <Button variant="primary" onClick={() => navigate(ROUTES.HOME)}>
            Return Home
          </Button>
        </div>
      </div>
    </Container>
  );
};

export default Forbidden;
