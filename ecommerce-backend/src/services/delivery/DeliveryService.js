const Order = require('../../models/order.model');
const Shipment = require('../../models/shipment.model');
const DeliveryProvider = require('../../models/deliveryProvider.model');
const ProviderRegistry = require('./ProviderRegistry');
const RoutingEngine = require('./RoutingEngine');
const { decrypt } = require('../../utils/encryption');
const AppError = require('../../utils/AppError');

class DeliveryService {
  /**
   * Main entry point to create a shipment for an order.
   */
  async createShipment(orderId) {
    const order = await Order.findById(orderId).populate('customer.userId');
    if (!order) throw new AppError(404, 'Order not found');

    if (!order.delivery || !order.delivery.shippingMethodId) {
       // Note: To be fully backwards compatible or handle legacy orders, we might need to look at `order.deliveryMethod` string.
       // Assuming new flow populates `order.delivery.shippingMethodId`.
       throw new AppError(400, 'Order does not have a shipping method assigned');
    }

    // 1. Resolve Provider via RoutingEngine
    const orderContext = {
      totalAmount: order.pricing.total,
      totalWeight: order.items.reduce((acc, item) => acc + (item.weight || 0) * item.quantity, 0),
      destinationPincode: order.shippingAddress.postalCode,
      destinationState: order.shippingAddress.state,
    };

    const providerId = await RoutingEngine.resolve(order.delivery.shippingMethodId, orderContext);
    
    // 2. Load Provider & decrypt credentials
    const providerDoc = await DeliveryProvider.findById(providerId);
    if (!providerDoc || !providerDoc.isEnabled) {
      throw new AppError(400, 'Resolved delivery provider is inactive or not found');
    }

    const credentials = this._decryptCredentials(providerDoc.credentials);

    // 3. Get Adapter Instance
    const adapter = ProviderRegistry.createAdapterInstance(providerDoc.adapterKey);

    // 4. Create Shipment Record in Pending state
    let shipment = new Shipment({
      orderId: order._id,
      providerId: providerDoc._id,
      shippingMethodId: order.delivery.shippingMethodId,
      status: 'pending',
      timeline: [{ status: 'pending', message: 'Shipment creation initiated' }],
      weight: orderContext.totalWeight,
    });
    await shipment.save();

    try {
      // 5. Call Provider Adapter
      const shipmentContext = {
        // Future: pass originWarehouse here if order.delivery has it
        originWarehouse: null,
      };

      const result = await adapter.createShipment(order, shipmentContext, credentials);

      // 6. Update Shipment Record
      shipment.providerShipmentId = result.providerShipmentId;
      shipment.trackingNumber = result.trackingNumber;
      shipment.estimatedDelivery = result.estimatedDelivery;
      shipment.status = 'booked';
      shipment.timeline.push({ status: 'booked', message: 'Shipment booked successfully' });
      await shipment.save();

      // 7. Update Order
      order.delivery.shipmentId = shipment._id;
      order.delivery.status = 'booked';
      order.delivery.awbNumber = result.trackingNumber;
      order.delivery.estimatedDelivery = result.estimatedDelivery;
      order.status = 'Processing'; // Update global order status
      await order.save();

      return shipment;
    } catch (error) {
      console.error('[DeliveryService] createShipment Error:', error);
      shipment.status = 'failed';
      shipment.timeline.push({ status: 'failed', message: error.message || 'Provider API failed' });
      await shipment.save();
      throw new AppError(500, `Shipment booking failed: ${error.message}`);
    }
  }

  async cancelShipment(shipmentId) {
    const shipment = await Shipment.findById(shipmentId);
    if (!shipment) throw new AppError(404, 'Shipment not found');

    const providerDoc = await DeliveryProvider.findById(shipment.providerId);
    const credentials = this._decryptCredentials(providerDoc.credentials);
    const adapter = ProviderRegistry.createAdapterInstance(providerDoc.adapterKey);

    await adapter.cancelShipment(shipment.providerShipmentId, credentials);

    shipment.status = 'cancelled';
    shipment.timeline.push({ status: 'cancelled', message: 'Shipment cancelled by admin' });
    await shipment.save();

    const order = await Order.findById(shipment.orderId);
    if (order && order.delivery) {
      order.delivery.status = 'cancelled';
      await order.save();
    }

    return shipment;
  }

  async trackShipment(shipmentId) {
    const shipment = await Shipment.findById(shipmentId);
    if (!shipment) throw new AppError(404, 'Shipment not found');

    const providerDoc = await DeliveryProvider.findById(shipment.providerId);
    const credentials = this._decryptCredentials(providerDoc.credentials);
    const adapter = ProviderRegistry.createAdapterInstance(providerDoc.adapterKey);

    const trackingResult = await adapter.trackShipment(shipment.trackingNumber, credentials);
    
    // Merge new timeline events
    // Simplification: In reality, we'd dedup events by status/timestamp
    shipment.status = trackingResult.status;
    shipment.timeline.push(...trackingResult.timeline);
    await shipment.save();

    const order = await Order.findById(shipment.orderId);
    if (order && order.delivery) {
      order.delivery.status = trackingResult.status;
      await order.save();
    }

    return trackingResult;
  }

  getPublicTrackingUrl(shipment, adapterKey) {
     const adapter = ProviderRegistry.createAdapterInstance(adapterKey);
     return adapter.getTrackingUrl(shipment.trackingNumber);
  }

  _decryptCredentials(encryptedMap) {
    const plain = {};
    for (const [key, val] of encryptedMap.entries()) {
      try {
        plain[key] = decrypt(val);
      } catch (e) {
        // Fallback for plain text during testing or if unencrypted
        plain[key] = val;
      }
    }
    return plain;
  }
}

module.exports = new DeliveryService();
