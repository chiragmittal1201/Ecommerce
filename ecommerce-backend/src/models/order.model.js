const mongoose = require('mongoose');

const { Schema, model } = mongoose;

const OrderItemSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: null,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    sku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    primaryVariantValue: {
      type: String,
      default: null,
    },
    subVariantValue: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    customer: {
      userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
      },
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine1: { type: String, required: true },
      addressLine2: { type: String, default: '' },
      landmark: { type: String, default: '' },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    payment: {
      method: {
        type: String,
        enum: ['COD', 'Card', 'UPI', 'Wallet', 'Net Banking'],
        required: true
      },
      provider: { type: String, default: null },
      paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
        default: 'Pending'
      },
      transactionId: { type: String, default: null },
      gatewayOrderId: { type: String, default: null },
      gatewayPaymentId: { type: String, default: null },
      gatewaySignature: { type: String, default: null },
      metadata: { type: Schema.Types.Mixed, default: {} },
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      shipping: { type: Number, required: true, min: 0 },
      tax: { type: Number, required: true, min: 0 },
      discount: { type: Number, required: true, min: 0 },
      total: { type: Number, required: true, min: 0 },
    },
    delivery: {
      deliveryMethod: { type: String, required: true, default: 'Standard' },
    },
    notes: {
      type: String,
      default: '',
    },
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Order must contain at least one item.',
      },
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = model('Order', OrderSchema);
