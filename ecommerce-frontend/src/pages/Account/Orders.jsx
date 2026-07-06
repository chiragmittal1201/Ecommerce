import React, { useState, useEffect } from 'react';
import { Package, AlertCircle } from 'lucide-react';
import { Card, EmptyState, Button, Spinner } from '../../components/ui';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { orderService } from '../../services/orderService';
import styles from './Account.module.scss';

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatCurrency = (amount) => {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const STATUS_STYLES = {
  Pending:    { bg: 'rgba(234,179,8,0.15)',   color: '#b45309' },
  Confirmed:  { bg: 'rgba(59,130,246,0.15)',  color: '#1d4ed8' },
  Processing: { bg: 'rgba(168,85,247,0.15)',  color: '#7e22ce' },
  Shipped:    { bg: 'rgba(14,165,233,0.15)',  color: '#0369a1' },
  Delivered:  { bg: 'rgba(34,197,94,0.15)',   color: '#15803d' },
  Cancelled:  { bg: 'rgba(239,68,68,0.15)',   color: '#dc2626' },
  Returned:   { bg: 'rgba(156,163,175,0.15)', color: '#4b5563' },
};

const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  return (
    <span style={{
      display: 'inline-block',
      padding: '3px 12px',
      borderRadius: '20px',
      fontSize: '0.75rem',
      fontWeight: 600,
      backgroundColor: style.bg,
      color: style.color,
    }}>
      {status}
    </span>
  );
};

// ─── Order Card ──────────────────────────────────────────────────────────────

const OrderCard = ({ order }) => {
  const itemCount  = order.items?.length ?? 0;
  const orderId    = (order._id || order.id || '').slice(-8).toUpperCase();
  const dateStr    = formatDate(order.createdAt || order.date);
  const total      = formatCurrency(order.pricing?.total ?? order.subtotal);

  return (
    <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      {/* Header row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: '0.75rem',
        marginBottom: '1rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid var(--border-color)',
      }}>
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
            Order Number
          </p>
          <p style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.9rem' }}>
            #{orderId}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
            Date
          </p>
          <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>{dateStr}</p>
        </div>
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
            Total Amount
          </p>
          <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-primary)' }}>
            {total}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', flexDirection: 'column', gap: '0.25rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Status</p>
          <StatusBadge status={order.status} />
        </div>
      </div>

      {/* Snapshot details row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '1rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid var(--border-color)',
        fontSize: '0.85rem'
      }}>
        <div>
          <span style={{ color: 'var(--text-secondary)' }}>Payment: </span>
          <strong>{order.payment?.method || 'N/A'}</strong> 
          <span style={{ color: 'var(--text-tertiary)', marginLeft: '4px' }}>
            ({order.payment?.paymentStatus || 'Pending'})
          </span>
        </div>
        <div>
          <span style={{ color: 'var(--text-secondary)' }}>Shipping: </span>
          <strong>{order.shippingAddress?.city ? `${order.shippingAddress.city}, ${order.shippingAddress.state}` : 'N/A'}</strong>
        </div>
      </div>

      {/* Items preview */}
      {order.items && order.items.length > 0 && (
        <div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            Items ({itemCount}):
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {order.items.map((item, idx) => (
              <li key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{
                  width: '48px', height: '48px', 
                  backgroundColor: 'var(--bg-secondary)', 
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  {item.product?.image ? (
                    <img src={item.product.image} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <Package size={20} color="var(--text-tertiary)" />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.875rem' }}>
                      {item.product?.name || item.name || item.productName}
                    </span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.875rem' }}>
                      {formatCurrency(item.lineTotal || (item.unitPrice || item.priceSnapshot) * item.quantity)}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Qty: {item.quantity} 
                    {item.selectedColor && ` | Color: ${item.selectedColor}`}
                    {item.selectedSize && ` | Size: ${item.selectedSize}`}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* TODO: Add "View Details" button here once /account/orders/:id route
          and Order Detail page are implemented in the Orders milestone. */}
    </Card>
  );
};

// ─── Orders Page ─────────────────────────────────────────────────────────────

export const Orders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const data = await orderService.getMyOrders();
        setOrders(data);
      } catch (err) {
        setError(err.message || 'Failed to load orders. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // ── Loading state ───────────────────────────────────────────
  if (loading) {
    return (
      <div className={styles.loadingState}>
        <Spinner size="lg" />
        <p className="text-secondary">Loading your orders...</p>
      </div>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (error) {
    return (
      <div className={styles.pageContent}>
        <h1 className="heading-3" style={{ marginBottom: '1.5rem' }}>My Orders</h1>
        <Card style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--color-danger)' }}>
            <AlertCircle size={40} strokeWidth={1.5} />
            <p>{error}</p>
            <Button variant="outline" onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.pageContent}>
      <h1 className="heading-3" style={{ marginBottom: '1.5rem' }}>My Orders</h1>

      {orders.length === 0 ? (
        <Card style={{ padding: '2rem' }}>
          <EmptyState
            title="No orders yet"
            description="When you place orders, they will appear here."
            illustration={<Package size={48} strokeWidth={1} color="var(--text-tertiary)" />}
            action={
              <Button variant="primary" onClick={() => navigate(ROUTES.SHOP)}>
                Start Shopping
              </Button>
            }
          />
        </Card>
      ) : (
        <div className={styles.ordersList}>
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
