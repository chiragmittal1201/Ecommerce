import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { ROUTES } from '../../constants/routes';
import { Container } from '../../components/ui';
import { calculateCheckoutSummary } from '../../services/checkoutSummary';
import { orderService } from '../../services/orderService';
import { addressService } from '../../services/addressService';
import { paymentService } from '../../services/paymentService';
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
  const [saveToAddressBook, setSaveToAddressBook] = useState(true);
  const [deliveryMethod, setDeliveryMethod] = useState('Standard');
  
  const [availableDeliveryMethods, setAvailableDeliveryMethods] = useState([]);
  
  const [paymentConfig, setPaymentConfig] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(''); // Will default based on config
  
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Prevent empty checkout
  useEffect(() => {
    if (!orderPlaced && (!cartItems || cartItems.length === 0)) {
      navigate(ROUTES.CART, { replace: true });
    }
  }, [cartItems, navigate, orderPlaced]);

  // Fetch Delivery Methods & Payment Config
  useEffect(() => {
    const initCheckout = async () => {
      try {
        const [payRes, delRes] = await Promise.all([
          paymentService.getConfig(),
          import('../../services/deliveryService').then(m => m.deliveryService.getMethods())
        ]);
        
        if (payRes.success) {
          setPaymentConfig(payRes.config);
          if (payRes.config.enabledMethods && payRes.config.enabledMethods.length > 0) {
            setPaymentMethod(payRes.config.enabledMethods[0]);
          }
        }
        
        if (delRes.success && delRes.methods) {
          setAvailableDeliveryMethods(delRes.methods);
          if (delRes.methods.length > 0) {
             setDeliveryMethod(delRes.methods[0]._id);
          }
        }
      } catch (err) {
        console.error('Failed to load checkout config', err);
      }
    };
    initCheckout();
  }, []);

  // Compute checkout summary with backend cartSubtotal
  useEffect(() => {
    if (cartItems && cartItems.length > 0) {
      const computed = calculateCheckoutSummary(cartItems, cartSubtotal);
      
      // If we have a delivery method selected, add its cost to the summary
      const selectedMethodObj = availableDeliveryMethods.find(m => m._id === deliveryMethod);
      if (selectedMethodObj && selectedMethodObj.rate && selectedMethodObj.rate.amount) {
         // Check free shipping threshold
         if (!selectedMethodObj.rate.isFreeAbove || computed.total < selectedMethodObj.rate.isFreeAbove) {
             computed.shipping = selectedMethodObj.rate.amount;
             computed.total += selectedMethodObj.rate.amount;
         } else {
             computed.shipping = 0; // Free
         }
      }
      
      // Attach cart items to summary for the UI to map over
      setSummary({ ...computed, items: cartItems });
    }
  }, [cartItems, cartSubtotal, deliveryMethod, availableDeliveryMethods]);

  const handlePlaceOrder = async () => {
    // Basic frontend validation
    if (!address || !address.fullName || !address.mobile && !address.phone || (!address.addressLine1 && !address.pincode && !address.postalCode)) {
      showToast("Please fill in or select a shipping address.", "error");
      return;
    }

    setLoading(true);

    // ── Save to Address Book (only for manually entered addresses, not saved ones) ──
    // address._id means the user selected a saved address — no need to save again.
    if (saveToAddressBook && !address._id) {
      try {
        // Check for exact duplicate before creating
        const existingRes = await addressService.getAddresses();
        const existing = existingRes.success ? (existingRes.addresses || []) : [];

        const normalise = (v) => (v || '').trim().toLowerCase();
        const phone = address.phone || address.mobile || '';
        const postalCode = address.postalCode || address.pincode || '';

        const isDuplicate = existing.some(
          (a) =>
            normalise(a.fullName)     === normalise(address.fullName)     &&
            normalise(a.phone)        === normalise(phone)                &&
            normalise(a.addressLine1) === normalise(address.addressLine1) &&
            normalise(a.addressLine2) === normalise(address.addressLine2) &&
            normalise(a.landmark)     === normalise(address.landmark)     &&
            normalise(a.city)         === normalise(address.city)         &&
            normalise(a.state)        === normalise(address.state)        &&
            normalise(a.postalCode)   === normalise(postalCode)           &&
            normalise(a.country)      === normalise(address.country || 'India')
        );

        if (!isDuplicate) {
          await addressService.createAddress({
            fullName:     address.fullName,
            phone:        phone,
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2 || '',
            landmark:     address.landmark     || '',
            city:         address.city,
            state:        address.state,
            postalCode:   postalCode,
            country:      address.country      || 'India',
            addressType:  address.addressType  || 'Home',
            isDefault:    false,
          });
        }
        // If duplicate — silently skip, no toast needed
      } catch (addrErr) {
        // Address save failure must NOT block order creation
        console.warn('[Checkout] Address save failed (non-blocking):', addrErr);
        showToast('Order placed successfully, but the address could not be saved.', 'error');
      }
    }

    try {
      // 1. Create Pending Order
      const resOrder = await orderService.createOrder({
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

      const newOrder = resOrder.order || resOrder;

      // 2. Create Payment Session
      const sessionRes = await paymentService.createSession({
        orderId: newOrder._id,
        provider: paymentConfig?.activeProvider || 'cod'
      });

      // 3. Process Payment (Gateway or COD)
      const provider = paymentConfig?.activeProvider || 'cod';
      
      if (provider === 'cod') {
        // COD skips gateway, jump straight to verify
        const verifyRes = await paymentService.verifyPayment({
          orderId: newOrder._id,
          provider: 'cod',
          verificationData: {}
        });
        
        if (verifyRes.success) {
          setOrderPlaced(true);
          await fetchCart(); // Refresh cart (which is now empty)
          navigate(ROUTES.ORDER_SUCCESS, { 
            replace: true, 
            state: { order: verifyRes.order, successAuth: true } 
          });
        }
      } else if (provider === 'razorpay') {
        const loadScript = (src) => new Promise((resolve) => {
          const script = document.createElement('script');
          script.src = src;
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });

        const resScript = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
        if (!resScript) {
          showToast('Razorpay SDK failed to load. Are you online?', 'error');
          return;
        }

        const options = {
          key: sessionRes.session.keyId,
          amount: sessionRes.session.amount,
          currency: sessionRes.session.currency,
          name: 'Modern Ecommerce',
          description: 'Order Payment',
          order_id: sessionRes.session.gatewayOrderId,
          handler: async function (response) {
            try {
              const verifyRes = await paymentService.verifyPayment({
                orderId: newOrder._id,
                provider: 'razorpay',
                verificationData: {
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature
                }
              });

              if (verifyRes.success) {
                setOrderPlaced(true);
                await fetchCart();
                navigate(ROUTES.ORDER_SUCCESS, { 
                  replace: true, 
                  state: { order: verifyRes.order, successAuth: true } 
                });
              }
            } catch (vErr) {
              console.error(vErr);
              showToast('Payment verification failed.', 'error');
            }
          },
          prefill: {
            name: address.fullName,
            email: address.email || '',
            contact: address.phone || address.mobile
          },
          theme: {
            color: '#000000'
          },
          modal: {
            ondismiss: function() {
              showToast('Payment cancelled by user. Your order is Pending.', 'warning');
            }
          }
        };

        const rzp1 = new window.Razorpay(options);
        rzp1.on('payment.failed', function (response) {
          showToast(response.error.description, 'error');
        });
        rzp1.open();
      } else {
        showToast("Gateway flow not fully implemented yet.", "warning");
      }
      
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
            <ShippingAddress
              value={address}
              onChange={setAddress}
              saveToAddressBook={saveToAddressBook}
              onSaveToAddressBookChange={setSaveToAddressBook}
            />
            <DeliveryMethod 
              value={deliveryMethod} 
              onChange={setDeliveryMethod} 
              availableMethods={availableDeliveryMethods}
            />
            <PaymentMethod 
              value={paymentMethod} 
              onChange={setPaymentMethod} 
              availableMethods={paymentConfig?.enabledMethods || []} 
            />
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
