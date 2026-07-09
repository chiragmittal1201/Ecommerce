const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const DeliveryProviderSchema = new Schema(
  {
    adapterKey: {
      type: String,
      required: true,
      unique: true,
    },
    isEnabled: {
      type: Boolean,
      default: false,
    },
    credentials: {
      type: Map,
      of: String,
      default: {},
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = model('DeliveryProvider', DeliveryProviderSchema);
