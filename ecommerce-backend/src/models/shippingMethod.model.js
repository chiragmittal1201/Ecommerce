const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const ShippingMethodSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      default: '',
    },
    isEnabled: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    estimatedDays: {
      min: { type: Number, default: 3 },
      max: { type: Number, default: 5 },
    },
    rate: {
      type: {
        type: String,
        enum: ['fixed', 'calculated'],
        default: 'fixed',
      },
      amount: {
        type: Number,
        default: 0,
      },
      isFreeAbove: {
        type: Number,
        default: null,
      },
    },
  },
  { timestamps: true }
);

module.exports = model('ShippingMethod', ShippingMethodSchema);
