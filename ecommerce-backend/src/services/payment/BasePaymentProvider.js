class BasePaymentProvider {
  /**
   * Initializes a payment session with the gateway.
   * @param {Object} order - The order document
   * @param {Object} config - The provider's configuration (keys, etc.)
   * @returns {Promise<Object>} - Gateway session payload for frontend
   */
  async createSession(order, config) {
    throw new Error('createSession must be implemented by the provider');
  }

  /**
   * Verifies the payment signature/status after frontend completion.
   * @param {Object} verificationData - Payload returned from frontend after payment
   * @param {Object} config - The provider's configuration
   * @returns {Promise<boolean>} - True if verification succeeds
   */
  async verifyPayment(verificationData, config) {
    throw new Error('verifyPayment must be implemented by the provider');
  }

  /**
   * Normalizes incoming webhook payloads.
   * @param {Object} payload - The raw webhook body
   * @param {string} signature - The webhook signature header
   * @param {Object} config - The provider's configuration
   * @returns {Promise<Object>} - Standardized event object: { status: 'Paid'|'Failed', transactionId, gatewayOrderId }
   */
  async handleWebhook(payload, signature, config) {
    throw new Error('handleWebhook must be implemented by the provider');
  }
}

module.exports = BasePaymentProvider;
