import React, { useState } from 'react';
import { Heart, Trash2, ExternalLink, AlertCircle } from 'lucide-react';
import { Card, EmptyState, Button, Spinner } from '../../components/ui';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useWishlist } from '../../contexts/WishlistContext';
import { transformProduct } from '../../utils/adapters';
import styles from './Account.module.scss';

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatCurrency = (amount) => {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

// ─── WishlistProductCard ─────────────────────────────────────────────────────
// A lean card — not a full StandardProductCard — because we need a Remove action
// and the backend wishlist item structure differs from a shop listing.

const WishlistProductCard = ({ item, onRemove, removing }) => {
  const navigate = useNavigate();
  const product = transformProduct(item.product);

  if (!product) return null;

  const productUrl = ROUTES.PRODUCT.replace(':id', product.id || product._id);
  const isOutOfStock = product.stock === 0 || !product.isPublished;
  const image = product.image;

  return (
    <Card style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative' }}>
      {/* Product image */}
      <div
        style={{
          width: '100%',
          paddingBottom: '75%',
          position: 'relative',
          borderRadius: '8px',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-secondary)',
          cursor: 'pointer',
        }}
        onClick={() => navigate(productUrl)}
      >
        {image ? (
          <img
            src={image}
            alt={product.name}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        ) : (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-tertiary)',
          }}>
            <Heart size={32} strokeWidth={1} />
          </div>
        )}
        {isOutOfStock && (
          <div style={{
            position: 'absolute', inset: 0,
            backgroundColor: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 600, fontSize: '0.85rem', letterSpacing: '0.05em',
          }}>
            OUT OF STOCK
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
          {product.category || ''}
        </p>
        <p
          style={{ fontWeight: 500, marginBottom: '0.5rem', cursor: 'pointer', lineHeight: 1.3 }}
          onClick={() => navigate(productUrl)}
        >
          {product.name}
        </p>
        <p style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
          {formatCurrency(product.price)}
        </p>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<ExternalLink size={14} />}
          onClick={() => navigate(productUrl)}
          style={{ flex: 1 }}
        >
          View
        </Button>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Trash2 size={14} />}
          onClick={() => onRemove(product)}
          isLoading={removing}
          style={{ color: 'var(--color-danger)' }}
        >
          Remove
        </Button>
      </div>
    </Card>
  );
};

// ─── Wishlist Page ───────────────────────────────────────────────────────────

export const Wishlist = () => {
  const navigate = useNavigate();
  const { wishlistItems: items, loading, error, toggleWishlist, fetchWishlist } = useWishlist();
  const [removingId, setRemovingId] = useState(null);

  const handleRemove = async (product) => {
    setRemovingId(product.id || product._id);
    await toggleWishlist(product);
    setRemovingId(null);
  };

  // ── Loading ──────────────────────────────────────────────────
  if (loading) {
    return (
      <div className={styles.loadingState}>
        <Spinner size="lg" />
        <p className="text-secondary">Loading your wishlist...</p>
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────
  if (error) {
    return (
      <div className={styles.pageContent}>
        <h1 className="heading-3" style={{ marginBottom: '1.5rem' }}>My Wishlist</h1>
        <Card style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--color-danger)' }}>
            <AlertCircle size={40} strokeWidth={1.5} />
            <p>{error}</p>
            <Button variant="outline" onClick={fetchWishlist}>Try Again</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.pageContent}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 className="heading-3">My Wishlist</h1>
        {items.length > 0 && (
          <span className="body-sm text-secondary">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
        )}
      </div>

      {/* TODO: "Move to Cart" will be implemented during Cart/Wishlist integration
          once CartContext is connected to the backend. */}

      {items.length === 0 ? (
        <Card style={{ padding: '2rem' }}>
          <EmptyState
            title="Your wishlist is empty"
            description="Save items you like to your wishlist to buy them later."
            illustration={<Heart size={48} strokeWidth={1} color="var(--text-tertiary)" />}
            action={
              <Button variant="primary" onClick={() => navigate(ROUTES.SHOP)}>
                Discover Products
              </Button>
            }
          />
        </Card>
      ) : (
        <div className={styles.productGrid}>
          {items.map((item, idx) => {
            const productId = item.product?._id || item.product?.id;
            return (
              <WishlistProductCard
                key={productId || idx}
                item={item}
                onRemove={handleRemove}
                removing={removingId === productId}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
