import React, { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { Container, Button } from '../../components/ui';
import styles from './Checkout.module.scss';

export const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthorized = location.state?.successAuth;
  const order = location.state?.order;
  const orderId = order?._id || order?.id || 'ORD-UNKNOWN';

  useEffect(() => {
    // Route guard - prevent direct navigation to success page
    if (!isAuthorized) {
      navigate(ROUTES.HOME, { replace: true });
    }
  }, [isAuthorized, navigate]);

  if (!isAuthorized) return null;

  return (
    <div className={styles.successPage}>
      <Container>
        <div className={styles.successCard}>
          <div className={styles.iconWrapper}>
            <CheckCircle size={40} />
          </div>
          
          <h1 className="heading-xl">Order Placed Successfully!</h1>
          <p className="body-lg">
            Thank you for shopping with us. We've received your order and will begin processing it shortly.
          </p>
          
          <div className={styles.orderDetailsBox} style={{
            backgroundColor: 'var(--color-neutral-50)',
            padding: '1.5rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '2rem',
            textAlign: 'left'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
              <div>
                <span className="color-text-secondary">Order ID:</span>
                <div style={{ fontWeight: 600, fontFamily: 'monospace', marginTop: '4px' }}>{orderId}</div>
              </div>
              <div>
                <span className="color-text-secondary">Date:</span>
                <div style={{ fontWeight: 600, marginTop: '4px' }}>
                  {order?.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Today'}
                </div>
              </div>
              <div>
                <span className="color-text-secondary">Total Amount:</span>
                <div style={{ fontWeight: 600, marginTop: '4px' }}>
                  ₹{order?.pricing?.total ? order.pricing.total.toLocaleString() : (order?.subtotal ? order.subtotal.toLocaleString() : '0')}
                </div>
              </div>
              <div>
                <span className="color-text-secondary">Status:</span>
                <div style={{ fontWeight: 600, marginTop: '4px', color: 'var(--color-success)' }}>
                  {order?.status || 'Pending'}
                </div>
              </div>
              
              <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--color-border)', paddingTop: '1rem', marginTop: '0.5rem' }}></div>
              
              <div>
                <span className="color-text-secondary">Payment Method:</span>
                <div style={{ fontWeight: 500, marginTop: '4px' }}>
                  {order?.payment?.method || 'N/A'} 
                  <span style={{ fontSize: '0.8em', marginLeft: '8px', color: 'var(--color-text-tertiary)' }}>
                    ({order?.payment?.paymentStatus || 'Pending'})
                  </span>
                </div>
              </div>
              <div>
                <span className="color-text-secondary">Shipping To:</span>
                <div style={{ fontWeight: 500, marginTop: '4px', lineHeight: 1.4 }}>
                  {order?.shippingAddress?.fullName}<br/>
                  <span className="color-text-secondary" style={{ fontSize: '0.85em' }}>
                    {order?.shippingAddress?.city ? `${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className={styles.actions}>
            <Button variant="outline" onClick={() => navigate(ROUTES.ACCOUNT)}>
              View Orders
            </Button>
            <Button variant="primary" onClick={() => navigate(ROUTES.SHOP)}>
              Continue Shopping
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
};
