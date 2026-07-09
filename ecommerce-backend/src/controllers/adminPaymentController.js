const PaymentSettings = require('../models/paymentSettings.model');
const { encrypt, decrypt } = require('../utils/encryption');
const AppError = require('../utils/AppError');

// Helper — always returns exactly one document.
// Uses upsert so concurrent first-requests never create duplicates.
const getOrCreateSettings = async () => {
  const settings = await PaymentSettings.findOneAndUpdate(
    {}, // match any document (there is always at most one)
    { $setOnInsert: {} }, // insert a blank doc with schema defaults if none exists
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: false,
    }
  );
  return settings;
};

// GET /api/admin/payment-settings
exports.getPaymentSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();

    // Convert to plain object to mask secrets before sending to frontend
    const settingsObj = settings.toObject();

    // Mask secrets — guard against missing sub-documents
    const rzp = settingsObj.providers?.razorpay;
    const stripe = settingsObj.providers?.stripe;
    const phonepe = settingsObj.providers?.phonepe;

    if (rzp?.encryptedSecret) rzp.encryptedSecret = '********';
    if (stripe?.encryptedSecret) stripe.encryptedSecret = '********';
    if (phonepe?.encryptedSalt) phonepe.encryptedSalt = '********';

    return res.status(200).json({
      success: true,
      settings: settingsObj
    });
  } catch (error) {
    console.error('Error fetching payment settings:', error);
    return next(new AppError(500, 'Failed to fetch payment settings'));
  }
};

// PUT /api/admin/payment-settings
exports.updatePaymentSettings = async (req, res, next) => {
  try {
    const { activeProvider, enabledMethods, providers } = req.body;
    const settings = await getOrCreateSettings();

    if (activeProvider) {
      settings.activeProvider = activeProvider;
    }

    if (enabledMethods && Array.isArray(enabledMethods)) {
      settings.enabledMethods = enabledMethods;
    }

    if (providers) {
      // Razorpay
      if (providers.razorpay) {
        if (providers.razorpay.isEnabled !== undefined) settings.providers.razorpay.isEnabled = providers.razorpay.isEnabled;
        if (providers.razorpay.keyId !== undefined) settings.providers.razorpay.keyId = providers.razorpay.keyId;

        // Only update secret if it's provided and not masked
        if (providers.razorpay.keySecret && providers.razorpay.keySecret !== '********') {
          settings.providers.razorpay.encryptedSecret = encrypt(providers.razorpay.keySecret);
        }
      }

      // Stripe
      if (providers.stripe) {
        if (providers.stripe.isEnabled !== undefined) settings.providers.stripe.isEnabled = providers.stripe.isEnabled;
        if (providers.stripe.publicKey !== undefined) settings.providers.stripe.publicKey = providers.stripe.publicKey;

        if (providers.stripe.secretKey && providers.stripe.secretKey !== '********') {
          settings.providers.stripe.encryptedSecret = encrypt(providers.stripe.secretKey);
        }
      }

      // PhonePe
      if (providers.phonepe) {
        if (providers.phonepe.isEnabled !== undefined) settings.providers.phonepe.isEnabled = providers.phonepe.isEnabled;
        if (providers.phonepe.merchantId !== undefined) settings.providers.phonepe.merchantId = providers.phonepe.merchantId;
        if (providers.phonepe.saltIndex !== undefined) settings.providers.phonepe.saltIndex = providers.phonepe.saltIndex;

        if (providers.phonepe.saltKey && providers.phonepe.saltKey !== '********') {
          settings.providers.phonepe.encryptedSalt = encrypt(providers.phonepe.saltKey);
        }
      }

      // COD
      if (providers.cod) {
        if (providers.cod.isEnabled !== undefined) settings.providers.cod.isEnabled = providers.cod.isEnabled;
      }
    }

    await settings.save();

    return res.status(200).json({
      success: true,
      message: 'Payment settings updated successfully'
    });
  } catch (error) {
    console.error('Error updating payment settings:', error);
    return next(new AppError(500, 'Failed to update payment settings'));
  }
};

