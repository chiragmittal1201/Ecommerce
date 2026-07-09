const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const DeliverySettingsSchema = new Schema(
  {
    shipmentTrigger: {
      type: String,
      enum: ['manual', 'after_order_confirmation', 'after_payment_verification', 'after_packaging'],
      default: 'manual',
    },
    fallbackProvider: {
      type: Schema.Types.ObjectId,
      ref: 'DeliveryProvider',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = model('DeliverySettings', DeliverySettingsSchema);
