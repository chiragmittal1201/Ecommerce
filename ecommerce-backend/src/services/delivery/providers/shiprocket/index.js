const BaseDeliveryAdapter = require('../../BaseDeliveryAdapter');

class ShiprocketAdapter extends BaseDeliveryAdapter {
  static getMetadata() {
    return {
      adapterKey: 'shiprocket',
      displayName: 'Shiprocket',
      description: 'Shiprocket API Integration',
      credentialsSchema: [
        { key: 'email', label: 'Email', type: 'text', required: true },
        { key: 'password', label: 'Password', type: 'password', required: true }
      ],
      supportedFeatures: ['createShipment', 'cancelShipment', 'trackShipment', 'generateLabel']
    };
  }

  async createShipment(order, shipmentContext, credentials) {
    // Skeleton implementation
    console.log('[Shiprocket] Creating shipment with credentials:', { email: credentials.email });
    return {
      providerShipmentId: `sr_${order._id}`,
      trackingNumber: `SR-TRK-${Math.floor(Math.random() * 1000000)}`,
      estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // +3 days
    };
  }

  async cancelShipment(providerShipmentId, credentials) {
    return true; 
  }

  async trackShipment(trackingNumber, credentials) {
    return {
      status: 'in_transit',
      timeline: [
        { status: 'booked', message: 'Shipment booked', timestamp: new Date(Date.now() - 86400000) },
        { status: 'in_transit', message: 'In Transit', timestamp: new Date() }
      ]
    };
  }

  async generateLabel(providerShipmentId, credentials) {
    return {
      labelFormat: 'url',
      labelData: 'https://example.com/dummy-label.pdf'
    };
  }

  async generateInvoice(providerShipmentId, credentials) {
    return {
      invoiceFormat: 'url',
      invoiceData: 'https://example.com/dummy-invoice.pdf'
    };
  }

  getTrackingUrl(trackingNumber) {
    return `https://shiprocket.co/tracking/${trackingNumber}`;
  }

  async verifyWebhookSignature(payload, headers, credentials) {
    // Real implementation would verify the x-api-key header or signature
    return true; 
  }
}

module.exports = ShiprocketAdapter;
