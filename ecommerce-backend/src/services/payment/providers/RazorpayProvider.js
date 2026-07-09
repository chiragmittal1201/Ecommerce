const BasePaymentProvider = require('../BasePaymentProvider');
const Razorpay = require('razorpay');
const crypto = require('crypto');

class RazorpayProvider extends BasePaymentProvider {
  _getRazorpayInstance(config) {
    if (!config.keyId || !config.secret) {
      throw new Error('Razorpay credentials missing in configuration');
    }
    return new Razorpay({
      key_id: config.keyId,
      key_secret: config.secret
    });
  }

  async createSession(order, config) {
    const rzp = this._getRazorpayInstance(config);

    // Razorpay amount is in minimum currency units (e.g., paise)
    const amountInPaise = Math.round(order.pricing.total * 100);

    const rzpOrder = await rzp.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_order_${order._id}`,
      notes: {
        orderId: order._id.toString()
      }
    });

    return {
      method: 'razorpay',
      gatewayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: config.keyId // needed by frontend
    };
  }

  async verifyPayment(verificationData, config) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = verificationData;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new Error('Incomplete verification data from Razorpay');
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', config.secret)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      return true;
    }
    return false;
  }

  async handleWebhook(payload, signature, config) {
    const webhookSecret = config.secret; // Or a separate webhook secret if configured
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');

    if (expectedSignature !== signature) {
      throw new Error('Invalid Webhook Signature');
    }

    const event = payload.event;
    const paymentData = payload.payload.payment.entity;
    
    // Normalize event
    return {
      orderId: paymentData.notes?.orderId,
      gatewayOrderId: paymentData.order_id,
      transactionId: paymentData.id,
      status: event === 'payment.captured' ? 'Paid' : 'Failed',
      rawEvent: event
    };
  }
}

module.exports = RazorpayProvider;
