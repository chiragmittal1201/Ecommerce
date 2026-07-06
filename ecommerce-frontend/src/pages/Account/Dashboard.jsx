import React, { useState, useEffect } from 'react';
import { ShoppingBag, Heart, MapPin, Package, AlertCircle } from 'lucide-react';
import { Card, EmptyState, Button, Spinner } from '../../components/ui';
import styles from './Account.module.scss';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { orderService } from '../../services/orderService';
import { wishlistService } from '../../services/wishlistService';
import { addressService } from '../../services/addressService';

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
      padding: '2px 10px',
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

// ─── Widget wrapper: shows spinner / error / content independently ──────────

const Widget = ({ loading, error, children }) => {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '1.5rem' }}>
        <Spinner size="md" />
      </div>
    );
  }
  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-danger)', padding: '1rem' }}>
        <AlertCircle size={16} />
        <span className="body-sm">{error}</span>
      </div>
    );
  }
  return children;
};

// ─── Dashboard ───────────────────────────────────────────────────────────────

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Per-widget data + state
  const [orders, setOrders]           = useState([]);
  const [ordersLoading, setOrdersLoading]     = useState(true);
  const [ordersError, setOrdersError]         = useState(null);

  const [wishlistCount, setWishlistCount]     = useState(null);
  const [wishlistLoading, setWishlistLoading] = useState(true);
  const [wishlistError, setWishlistError]     = useState(null);

  const [addrCount, setAddrCount]         = useState(null);
  const [addrLoading, setAddrLoading]     = useState(true);
  const [addrError, setAddrError]         = useState(null);

  useEffect(() => {
    if (!user) return;

    // Fire all three requests in parallel; each widget handles its own failure.
    Promise.allSettled([
      orderService.getMyOrders(),
      wishlistService.getWishlist(),
      addressService.getAddresses(),
    ]).then(([ordersResult, wishlistResult, addrResult]) => {
      // Orders
      if (ordersResult.status === 'fulfilled') {
        setOrders(ordersResult.value);
      } else {
        setOrdersError('Could not load orders');
      }
      setOrdersLoading(false);

      // Wishlist — backend returns { wishlist: { items: [] } }
      if (wishlistResult.status === 'fulfilled') {
        const items = wishlistResult.value?.wishlist?.items ?? [];
        setWishlistCount(items.length);
      } else {
        setWishlistError('Could not load wishlist');
      }
      setWishlistLoading(false);

      // Addresses — backend returns { addresses: [] }
      if (addrResult.status === 'fulfilled') {
        const addrs = addrResult.value?.addresses ?? [];
        setAddrCount(addrs.length);
      } else {
        setAddrError('Could not load addresses');
      }
      setAddrLoading(false);
    });
  }, [user]);

  if (!user) return null;

  const firstName = user.firstName || user.name?.split(' ')[0] || 'User';
  const fullName  = user.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user.name || 'User';
  const initials = firstName.charAt(0).toUpperCase();

  const recentOrders = orders.slice(0, 5);

  return (
    <div className={styles.dashboardGrid}>
      {/* ── Welcome Card ──────────────────────────────────────── */}
      <Card className={styles.welcomeCard}>
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%',
          backgroundColor: 'var(--color-primary)', color: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2rem', fontWeight: '600', flexShrink: 0,
        }}>
          {initials}
        </div>
        <div className={styles.userInfo}>
          <h1 className="heading-3">Welcome back, {firstName}</h1>
          <div className="body-md text-secondary">
            <p>{fullName}</p>
            <p>{user.email}</p>
            <p>{user.phone || 'No phone added'}</p>
          </div>
        </div>
      </Card>

      {/* ── Stats Grid ────────────────────────────────────────── */}
      <div className={styles.statsGrid}>
        {/* Orders stat */}
        <Card className={styles.statCard}>
          <div className={styles.statIcon}><ShoppingBag size={24} /></div>
          <div className={styles.statInfo}>
            <Widget loading={ordersLoading} error={ordersError}>
              <span className={styles.statValue}>{orders.length}</span>
            </Widget>
            <span className={styles.statLabel}>Total Orders</span>
          </div>
        </Card>

        {/* Wishlist stat */}
        <Card className={styles.statCard}>
          <div className={styles.statIcon}><Heart size={24} /></div>
          <div className={styles.statInfo}>
            <Widget loading={wishlistLoading} error={wishlistError}>
              <span className={styles.statValue}>{wishlistCount ?? 0}</span>
            </Widget>
            <span className={styles.statLabel}>Wishlist Items</span>
          </div>
        </Card>

        {/* Addresses stat */}
        <Card className={styles.statCard}>
          <div className={styles.statIcon}><MapPin size={24} /></div>
          <div className={styles.statInfo}>
            <Widget loading={addrLoading} error={addrError}>
              <span className={styles.statValue}>{addrCount ?? 0}</span>
            </Widget>
            <span className={styles.statLabel}>Saved Addresses</span>
          </div>
        </Card>
      </div>

      {/* ── Recent Orders ─────────────────────────────────────── */}
      <div className={styles.recentOrders}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Recent Orders</h3>
          {!ordersLoading && orders.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.ACCOUNT_ORDERS)}>
              View All
            </Button>
          )}
        </div>

        <Card style={{ padding: '1.5rem' }}>
          <Widget loading={ordersLoading} error={ordersError}>
            {recentOrders.length === 0 ? (
              <EmptyState
                title="No recent orders"
                description="You haven't placed any orders yet."
                illustration={<Package size={48} strokeWidth={1} color="var(--text-tertiary)" />}
                action={
                  <Button variant="primary" onClick={() => navigate(ROUTES.SHOP)}>
                    Start Shopping
                  </Button>
                }
              />
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                      {['Order ID', 'Date', 'Items', 'Total', 'Status'].map((h) => (
                        <th key={h} style={{
                          textAlign: 'left', padding: '0.5rem 0.75rem',
                          color: 'var(--text-secondary)', fontWeight: 500,
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order._id} style={{ borderBottom: '1px solid var(--border-color-light, var(--border-color))' }}>
                        <td style={{ padding: '0.75rem', fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                          #{(order._id || '').slice(-8).toUpperCase()}
                        </td>
                        <td style={{ padding: '0.75rem', color: 'var(--text-secondary)' }}>
                          {formatDate(order.createdAt || order.date)}
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          {order.totalItems ?? order.items?.length ?? 0}
                        </td>
                        <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                          {formatCurrency(order.subtotal)}
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <StatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Widget>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
