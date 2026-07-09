const PaymentService = require('../services/payment/PaymentService');
const Order = require('../models/order.model');
const Product = require('../models/product.model');
const Cart = require('../models/cart.model');
const AppError = require('../utils/AppError');

// GET /api/payments/config
exports.getPaymentConfig = async (req, res, next) => {
  try {
    const settings = await PaymentService.getSettings();
    
    // Only return public data
    const publicConfig = {
      enabledMethods: settings.enabledMethods,
      activeProvider: settings.activeProvider,
      publicKeys: {
        razorpay: settings.providers.razorpay?.isEnabled ? settings.providers.razorpay.keyId : null,
        stripe: settings.providers.stripe?.isEnabled ? settings.providers.stripe.publicKey : null,
      }
    };

    return res.status(200).json({
      success: true,
      config: publicConfig
    });
  } catch (error) {
    return next(new AppError(500, 'Failed to fetch payment config'));
  }
};

// POST /api/payments/create-session
exports.createSession = async (req, res, next) => {
  try {
    const { orderId, provider } = req.body;
    
    const order = await Order.findOne({ _id: orderId, 'customer.userId': req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status !== 'Pending' && order.payment.paymentStatus !== 'Pending') {
      return res.status(400).json({ message: 'Order is already processed' });
    }

    const sessionData = await PaymentService.createSession(order, provider);

    return res.status(200).json({
      success: true,
      session: sessionData
    });
  } catch (error) {
    console.error('Create Session Error:', error);
    return res.status(400).json({ message: error.message || 'Failed to create payment session' });
  }
};

// POST /api/payments/verify
exports.verifyPayment = async (req, res, next) => {
  try {
    const { verificationData, provider, orderId } = req.body;
    
    const order = await Order.findOne({ _id: orderId, 'customer.userId': req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isVerified = await PaymentService.verifyPayment(verificationData, provider);

    if (isVerified) {
      // Mark as paid or Confirmed for COD
      if (provider === 'cod') {
        order.payment.paymentStatus = 'Pending';
      } else {
        order.payment.paymentStatus = 'Paid';
      }
      order.status = 'Confirmed';
      
      // Store gateway payment ID if available
      if (verificationData?.razorpay_payment_id) order.payment.gatewayPaymentId = verificationData.razorpay_payment_id;
      if (verificationData?.razorpay_order_id) order.payment.gatewayOrderId = verificationData.razorpay_order_id;
      if (verificationData?.razorpay_signature) order.payment.gatewaySignature = verificationData.razorpay_signature;
      
      await order.save();

      // Trigger Delivery System if configured
      try {
        const DeliverySettings = require('../models/deliverySettings.model');
        const DeliveryService = require('../services/delivery/DeliveryService');
        const settings = await DeliverySettings.findOne();
        
        if (settings && 
           (settings.shipmentTrigger === 'after_order_confirmation' || 
            (settings.shipmentTrigger === 'after_payment_verification' && order.payment.paymentStatus === 'Paid'))) {
          
          await DeliveryService.createShipment(order._id);
        }
      } catch (deliveryError) {
        console.error('[Delivery Trigger] Failed to automatically create shipment:', deliveryError);
        // Do not fail the payment verification if delivery booking fails
      }

      // Deduct inventory
      for (const item of order.items) {
        const product = await Product.findById(item.productId);
        if (product) {
          product.stock -= item.quantity;
          await product.save();
        }
      }

      // Clear Cart
      const cart = await Cart.findOne({ user: req.user._id });
      if (cart) {
        cart.items = [];
        cart.subtotal = 0;
        cart.itemCount = 0;
        await cart.save();
      }

      return res.status(200).json({
        success: true,
        message: 'Payment verified successfully',
        order
      });
    } else {
      order.payment.paymentStatus = 'Failed';
      await order.save();
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Verify Payment Error:', error);
    return res.status(400).json({ message: error.message || 'Failed to verify payment' });
  }
};

// POST /api/payments/webhook/:provider
exports.handleWebhook = async (req, res, next) => {
  try {
    const { provider } = req.params;
    const signature = req.headers['x-razorpay-signature'] || req.headers['stripe-signature'];
    
    // Pass the raw body if needed, or req.body depending on provider implementation
    const event = await PaymentService.handleWebhook(req.body, signature, provider);
    
    // Find order by native order id (passed via notes)
    if (event.orderId) {
      const order = await Order.findById(event.orderId);
      if (order) {
        // Idempotency check
        if (order.payment.paymentStatus === 'Paid') {
          return res.status(200).json({ success: true, message: 'Order already processed' });
        }

        if (event.status === 'Paid') {
          order.payment.paymentStatus = 'Paid';
          order.status = 'Confirmed';
          order.payment.gatewayPaymentId = event.transactionId;
          order.payment.gatewayOrderId = event.gatewayOrderId;
          await order.save();

          // Trigger Delivery System if configured
          try {
            const DeliverySettings = require('../models/deliverySettings.model');
            const DeliveryService = require('../services/delivery/DeliveryService');
            const settings = await DeliverySettings.findOne();
            
            if (settings && 
               (settings.shipmentTrigger === 'after_order_confirmation' || 
                (settings.shipmentTrigger === 'after_payment_verification' && order.payment.paymentStatus === 'Paid'))) {
              
              await DeliveryService.createShipment(order._id);
            }
          } catch (deliveryError) {
            console.error('[Delivery Trigger Webhook] Failed to automatically create shipment:', deliveryError);
          }

          // Deduct inventory
          for (const item of order.items) {
            const product = await Product.findById(item.productId);
            if (product) {
              product.stock -= item.quantity;
              await product.save();
            }
          }

          // Optionally clear cart for this user
          const cart = await Cart.findOne({ user: order.customer.userId });
          if (cart) {
            cart.items = [];
            cart.subtotal = 0;
            cart.itemCount = 0;
            await cart.save();
          }
        } else if (event.status === 'Failed') {
          order.payment.paymentStatus = 'Failed';
          await order.save();
        }
      }
    }
    
    return res.status(200).json({ success: true, event });
  } catch (error) {
    console.error('Webhook Error:', error);
    return res.status(400).json({ message: error.message || 'Webhook processing failed' });
  }
};
