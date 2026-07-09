const mongoose = require('mongoose');

const { Schema, model } = mongoose;

const PaymentSettingsSchema = new Schema(
  {
    activeProvider: {
      type: String,
      enum: ['cod', 'razorpay', 'stripe', 'phonepe', 'cashfree', 'payu'],
      default: 'cod',
    },
    enabledMethods: {
      type: [String],
      default: ['COD'],
    },
    providers: {
      cod: {
        isEnabled: { type: Boolean, default: true },
        displayName: { type: String, default: 'Cash on Delivery' },
      },
      razorpay: {
        isEnabled: { type: Boolean, default: false },
        keyId: { type: String, default: '' },
        encryptedSecret: { type: String, default: '' },
        displayName: { type: String, default: 'Razorpay' },
      },
      stripe: {
        isEnabled: { type: Boolean, default: false },
        publicKey: { type: String, default: '' },
        encryptedSecret: { type: String, default: '' },
        displayName: { type: String, default: 'Stripe' },
      },
      phonepe: {
        isEnabled: { type: Boolean, default: false },
        merchantId: { type: String, default: '' },
        encryptedSalt: { type: String, default: '' },
        saltIndex: { type: String, default: '1' },
        displayName: { type: String, default: 'PhonePe' },
      },
    },
  },
  { timestamps: true }
);

module.exports = model('PaymentSettings', PaymentSettingsSchema);
