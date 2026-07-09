const BasePaymentProvider = require('../BasePaymentProvider');

class CODProvider extends BasePaymentProvider {
  async createSession(order, config) {
    // COD doesn't need an external gateway session
    return {
      success: true,
      method: 'cod',
      message: 'Order created for Cash on Delivery',
      orderId: order._id
    };
  }

  async verifyPayment(verificationData, config) {
    // COD is implicitly verified upon order creation or handled manually at delivery
    return true;
  }

  async handleWebhook(payload, signature, config) {
    throw new Error('Webhooks not supported for COD');
  }
}

module.exports = CODProvider;
