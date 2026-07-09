const PaymentSettings = require('../../models/paymentSettings.model');
const CODProvider = require('./providers/CODProvider');
const RazorpayProvider = require('./providers/RazorpayProvider');
const { decrypt } = require('../../utils/encryption');

class PaymentService {
  constructor() {
    this.providers = {
      cod: new CODProvider(),
      razorpay: new RazorpayProvider()
      // StripeProvider, PhonePeProvider, etc. can be added here
    };
  }

  async getSettings() {
    const settings = await PaymentSettings.findOneAndUpdate(
      {},
      { $setOnInsert: {} },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: false }
    );
    return settings;
  }

  async getActiveProvider() {
    const settings = await this.getSettings();
    return settings.activeProvider;
  }

  async getProviderConfig(providerName) {
    const settings = await this.getSettings();
    const config = settings.providers[providerName];
    if (!config) throw new Error(`Provider config not found for ${providerName}`);

    // Decrypt secrets if they exist
    const decryptedConfig = { ...config.toObject() };
    if (decryptedConfig.encryptedSecret) {
      decryptedConfig.secret = decrypt(decryptedConfig.encryptedSecret);
    }
    if (decryptedConfig.encryptedSalt) {
      decryptedConfig.salt = decrypt(decryptedConfig.encryptedSalt);
    }
    return decryptedConfig;
  }

  async createSession(order, providerName) {
    const provider = providerName || await this.getActiveProvider();
    if (!this.providers[provider]) {
      throw new Error(`Provider ${provider} is not implemented`);
    }

    const config = await this.getProviderConfig(provider);
    if (!config.isEnabled) {
      throw new Error(`Provider ${provider} is currently disabled`);
    }

    return await this.providers[provider].createSession(order, config);
  }

  async verifyPayment(verificationData, providerName) {
    const provider = providerName || await this.getActiveProvider();
    if (!this.providers[provider]) {
      throw new Error(`Provider ${provider} is not implemented`);
    }

    const config = await this.getProviderConfig(provider);
    return await this.providers[provider].verifyPayment(verificationData, config);
  }

  async handleWebhook(payload, signature, providerName) {
    if (!this.providers[providerName]) {
      throw new Error(`Provider ${providerName} is not implemented`);
    }

    const config = await this.getProviderConfig(providerName);
    return await this.providers[providerName].handleWebhook(payload, signature, config);
  }
}

module.exports = new PaymentService();
