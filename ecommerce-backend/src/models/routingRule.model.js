const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const RoutingRuleSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    shippingMethodId: {
      type: Schema.Types.ObjectId,
      ref: 'ShippingMethod',
      required: true,
    },
    priority: {
      type: Number,
      default: 10, // Lower is higher priority
    },
    conditions: {
      zones: [{ type: Schema.Types.ObjectId, ref: 'DeliveryZone' }],
      minWeight: { type: Number, default: 0 },
      maxWeight: { type: Number, default: null },
      minOrderValue: { type: Number, default: 0 },
      maxOrderValue: { type: Number, default: null },
    },
    action: {
      type: {
        type: String,
        enum: ['fixed_provider'], // Future: cheapest, fastest
        default: 'fixed_provider',
      },
      providerId: {
        type: Schema.Types.ObjectId,
        ref: 'DeliveryProvider',
        required: true,
      },
    },
    isEnabled: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = model('RoutingRule', RoutingRuleSchema);
