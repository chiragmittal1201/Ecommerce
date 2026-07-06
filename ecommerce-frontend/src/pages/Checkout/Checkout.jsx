import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { ROUTES } from '../../constants/routes';
import { Container } from '../../components/ui';
import { calculateCheckoutSummary } from '../../services/checkoutSummary';
import { orderService } from '../../services/orderService';
import { ShippingAddress } from './components/ShippingAddress';
import { DeliveryMethod } from './components/DeliveryMethod';
import { PaymentMethod } from './components/PaymentMethod';
import { OrderSummary } from './components/OrderSummary';
import styles from './Checkout.module.scss';

export const Checkout = () => {
  const { cartItems, cartSubtotal, fetchCart, showToast } = useCart();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);

  const [address, setAddress] = useState(null);
  const [deliveryMethod, setDeliveryMethod] = useState('Standard');
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Prevent empty checkout
  useEffect(() => {
    if (!orderPlaced && (!cartItems || cartItems.length === 0)) {
      navigate(ROUTES.CART, { replace: true });
    }
  }, [cartItems, navigate, orderPlaced]);

  // Compute checkout summary with backend cartSubtotal
  useEffect(() => {
    if (cartItems && cartItems.length > 0) {
      const computed = calculateCheckoutSummary(cartItems, cartSubtotal);
      // Attach cart items to summary for the UI to map over
      setSummary({ ...computed, items: cartItems });
    }
  }, [cartItems, cartSubtotal]);

  const handlePlaceOrder = async () => {
    // Basic frontend validation
    if (!address || !address.fullName || !address.mobile && !address.phone || (!address.addressLine1 && !address.pincode && !address.postalCode)) {
      showToast("Please fill in or select a shipping address.", "error");
      return;
    }

    setLoading(true);
    try {
      const newOrder = await orderService.createOrder({
        shippingAddress: {
          fullName: address.fullName,
          phone: address.phone || address.mobile,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2 || '',
          landmark: address.landmark || '',
          city: address.city,
          state: address.state,
          postalCode: address.postalCode || address.pincode,
          country: address.country || 'India',
        },
        paymentMethod,
        deliveryMethod,
      });
      
      setOrderPlaced(true);
      
      // Sync cart state (backend already cleared it during order creation)
      await fetchCart();
      
      // Navigate to success, passing the real order details
      navigate(ROUTES.ORDER_SUCCESS, { 
        replace: true, 
        state: { 
          order: newOrder,
          successAuth: true 
        } 
      });
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to place order. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!cartItems || cartItems.length === 0 || !summary) {
    return null; // Let the useEffect redirect
  }

  return (
    <div className={styles.checkoutPage}>
      <Container>
        <div className={styles.header}>
          <h1 className="heading-xl">Checkout</h1>
        </div>

        <div className={styles.mainLayout}>
          <div className={styles.formsColumn}>
            <ShippingAddress value={address} onChange={setAddress} />
            <DeliveryMethod value={deliveryMethod} onChange={setDeliveryMethod} />
            <PaymentMethod value={paymentMethod} onChange={setPaymentMethod} />
          </div>

          <div className={styles.summaryColumn}>
            <div className={styles.stickyWrapper}>
              <OrderSummary 
                summary={summary} 
                loading={loading}
                onPlaceOrder={handlePlaceOrder}
              />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};
