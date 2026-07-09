class BaseDeliveryAdapter {
  /**
   * Return metadata defining this provider for the admin UI.
   * Override this in your implementation.
   */
  static getMetadata() {
    throw new Error('getMetadata() must be implemented by adapter');
  }

  // Example metadata return:
  // return {
  //   adapterKey: 'my_courier',
  //   displayName: 'My Courier',
  //   description: 'Integration for My Courier',
  //   credentialsSchema: [
  //     { key: 'apiKey', label: 'API Key', type: 'password', required: true }
  //   ],
  //   supportedFeatures: ['createShipment', 'trackShipment']
  // };

  /**
   * Create a shipment with the provider.
   * @param {Object} order The hydrated order object
   * @param {Object} shipmentContext Includes originWarehouse, weight, dimensions
   * @param {Object} credentials Decrypted provider credentials
   * @returns {Promise<Object>} { providerShipmentId, trackingNumber, estimatedDelivery }
   */
  async createShipment(order, shipmentContext, credentials) {
    throw new Error('Not implemented');
  }

  /**
   * Cancel an existing shipment.
   * @param {String} providerShipmentId
   * @param {Object} credentials
   * @returns {Promise<Boolean>}
   */
  async cancelShipment(providerShipmentId, credentials) {
    throw new Error('Not implemented');
  }

  /**
   * Fetch current tracking status.
   * @param {String} trackingNumber
   * @param {Object} credentials
   * @returns {Promise<Object>} { status, timeline: [{ status, message, timestamp }] }
   */
  async trackShipment(trackingNumber, credentials) {
    throw new Error('Not implemented');
  }

  /**
   * Generate shipping label.
   * @param {String} providerShipmentId
   * @param {Object} credentials
   * @returns {Promise<Object>} { labelFormat, labelData }
   */
  async generateLabel(providerShipmentId, credentials) {
    throw new Error('Not implemented');
  }

  /**
   * Generate commercial invoice.
   * @param {String} providerShipmentId
   * @param {Object} credentials
   * @returns {Promise<Object>} { invoiceFormat, invoiceData }
   */
  async generateInvoice(providerShipmentId, credentials) {
    throw new Error('Not implemented');
  }

  /**
   * Get dynamic public tracking URL.
   * @param {String} trackingNumber
   * @returns {String} URL
   */
  getTrackingUrl(trackingNumber) {
    throw new Error('Not implemented');
  }

  /**
   * Verify webhook payload signature.
   * @param {Object} payload
   * @param {Object} headers
   * @param {Object} credentials
   * @returns {Promise<Boolean>}
   */
  async verifyWebhookSignature(payload, headers, credentials) {
    throw new Error('Not implemented');
  }
}

module.exports = BaseDeliveryAdapter;
