const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const ShipmentTimelineSchema = new Schema({
  status: { type: String, required: true },
  message: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
  rawEvent: { type: Schema.Types.Mixed, default: {} },
}, { _id: false });

const ShipmentSchema = new Schema(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'DeliveryProvider',
      required: true,
    },
    shippingMethodId: {
      type: Schema.Types.ObjectId,
      ref: 'ShippingMethod',
      required: true,
    },
    originWarehouseId: {
      type: Schema.Types.ObjectId,
      ref: 'Warehouse',
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'booked', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'cancelled', 'returned'],
      default: 'pending',
    },
    providerShipmentId: {
      type: String,
      default: '',
    },
    trackingNumber: {
      type: String,
      default: '',
    },
    estimatedDelivery: {
      type: Date,
      default: null,
    },
    pickedUpAt: {
      type: Date,
      default: null,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    timeline: [ShipmentTimelineSchema],
    weight: {
      type: Number, // in grams
      default: 0,
    },
    dimensions: {
      l: { type: Number, default: 0 },
      w: { type: Number, default: 0 },
      h: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = model('Shipment', ShipmentSchema);
