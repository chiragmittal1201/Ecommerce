import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, AlertTriangle } from 'lucide-react';
import { Container, EmptyState, Button, Modal, Spinner } from '../../components/ui';
import { useCart } from '../../contexts/CartContext';
import { ROUTES } from '../../constants/routes';
import { CartItem } from './components/CartItem/CartItem';
import { OrderSummary } from './components/OrderSummary/OrderSummary';
import { calculateCheckoutSummary } from '../../services/checkoutSummary';
import styles from './Cart.module.scss';

export const Cart = () => {
  const {
    cartItems,
    cartSubtotal,    // from backend
    cartLoading,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // ── Loading state ─────────────────────────────────────────────────────
  if (cartLoading) {
    return (
      <Container className={styles.cartPage}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '40vh', gap: '1rem' }}>
          <Spinner size="lg" />
          <p className="body-md text-secondary">Loading your cart...</p>
        </div>
      </Container>
    );
  }

  // ── Empty state ───────────────────────────────────────────────────────
  if (!cartItems || cartItems.length === 0) {
    return (
      <Container className={styles.cartPage}>
        <div className={styles.emptyWrap}>
          <EmptyState
            title="Your cart is empty"
            description="Looks like you haven't added anything to your cart yet."
            illustration={<ShoppingCart size={64} strokeWidth={1} />}
            action={
              <Link to={ROUTES.SHOP}>
                <Button variant="primary">Continue Shopping</Button>
              </Link>
            }
          />
        </div>
      </Container>
    );
  }

  // ── Totals ────────────────────────────────────────────────────────────
  // cartSubtotal comes directly from the backend (recalculated server-side).
  // Shipping + discount are still frontend calculations, isolated in
  // checkoutSummary.js so replacing them is a single-file change.
  const summary = calculateCheckoutSummary(cartItems, cartSubtotal);

  const handleClearConfirm = async () => {
    setIsClearing(true);
    try {
      await clearCart();
    } finally {
      setIsClearing(false);
      setIsClearModalOpen(false);
    }
  };

  // Total displayed item count (sum of quantities, not unique products)
  const displayCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <main className={`animate-in fade-in duration-500 ${styles.cartPage}`}>
      <Container>
        <div className={styles.header}>
          <h1 className="heading-2xl">Shopping Cart</h1>
          <span className="body-md color-text-secondary">
            {displayCount} {displayCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className={styles.mainLayout}>
          {/* Items */}
          <div className={styles.itemsColumn}>
            <div className={styles.itemsList}>
              {cartItems.map((item) => (
                <CartItem
                  key={item.cartItemId}
                  item={item}
                  updateQuantity={updateQuantity}
                  removeItem={removeItem}
                />
              ))}
            </div>

            <div className={styles.cartActions}>
              <Link to={ROUTES.SHOP}>
                <Button variant="outline">Continue Shopping</Button>
              </Link>
              <Button
                variant="ghost"
                className="color-error"
                onClick={() => setIsClearModalOpen(true)}
              >
                Clear Cart
              </Button>
            </div>
          </div>

          {/* Summary */}
          <div className={styles.summaryColumn}>
            <OrderSummary
              subtotal={summary.subtotal}
              shipping={summary.shipping}
              discount={summary.discount}
              total={summary.grandTotal}
            />
          </div>
        </div>
      </Container>

      {/* Clear cart confirmation modal */}
      <Modal
        isOpen={isClearModalOpen}
        onClose={() => !isClearing && setIsClearModalOpen(false)}
        title="Clear Cart"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsClearModalOpen(false)} disabled={isClearing}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClearConfirm} isLoading={isClearing}>
              Clear Cart
            </Button>
          </>
        }
      >
        <div className={styles.modalContent}>
          <AlertTriangle size={24} className="color-error" />
          <p>Are you sure you want to remove all items from your cart?</p>
        </div>
      </Modal>
    </main>
  );
};
