const ProviderRegistry = require('../services/delivery/ProviderRegistry');
const DeliveryProvider = require('../models/deliveryProvider.model');
const DeliverySettings = require('../models/deliverySettings.model');
const DeliveryZone = require('../models/deliveryZone.model');
const ShippingMethod = require('../models/shippingMethod.model');
const RoutingRule = require('../models/routingRule.model');
const Warehouse = require('../models/warehouse.model');
const AppError = require('../utils/AppError');
const { encrypt, decrypt } = require('../utils/encryption');

// Ensure registry is initialized
ProviderRegistry.initialize();

exports.getAdapters = (req, res, next) => {
  try {
    const adapters = ProviderRegistry.getAllMetadata();
    res.status(200).json({ success: true, adapters });
  } catch (error) {
    next(new AppError(500, 'Failed to fetch adapters'));
  }
};

// =================== SETTINGS ===================
const getOrCreateSettings = async () => {
  return await DeliverySettings.findOneAndUpdate(
    {},
    { $setOnInsert: {} },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: false }
  ).populate('fallbackProvider');
};

exports.getSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    res.status(200).json({ success: true, settings });
  } catch (error) {
    next(new AppError(500, 'Failed to fetch settings'));
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const { shipmentTrigger, fallbackProvider } = req.body;
    const settings = await getOrCreateSettings();

    if (shipmentTrigger) settings.shipmentTrigger = shipmentTrigger;
    if (fallbackProvider !== undefined) settings.fallbackProvider = fallbackProvider;

    await settings.save();
    res.status(200).json({ success: true, settings });
  } catch (error) {
    next(new AppError(500, 'Failed to update settings'));
  }
};

// =================== PROVIDERS ===================
exports.getProviders = async (req, res, next) => {
  try {
    const providers = await DeliveryProvider.find();
    
    // Mask credentials based on adapter metadata
    const maskedProviders = providers.map(p => {
      const obj = p.toObject();
      const metadata = ProviderRegistry.getAllMetadata().find(m => m.adapterKey === obj.adapterKey);
      
      if (metadata && obj.credentials) {
        metadata.credentialsSchema.forEach(field => {
          if (field.type === 'password' && obj.credentials[field.key]) {
            obj.credentials[field.key] = '********';
          } else if (obj.credentials[field.key]) {
             try {
                 obj.credentials[field.key] = decrypt(obj.credentials[field.key]);
             } catch(e) {
                 // Fallback if not encrypted
             }
          }
        });
      }
      return obj;
    });

    res.status(200).json({ success: true, providers: maskedProviders });
  } catch (error) {
    console.error(error);
    next(new AppError(500, 'Failed to fetch providers'));
  }
};

exports.createProvider = async (req, res, next) => {
  try {
    const { adapterKey, credentials, isEnabled, notes } = req.body;
    
    // Validate adapter exists
    const metadata = ProviderRegistry.getAllMetadata().find(m => m.adapterKey === adapterKey);
    if (!metadata) throw new AppError(400, 'Invalid adapterKey');

    // Encrypt credentials
    const encryptedCredentials = new Map();
    if (credentials) {
      for (const [key, value] of Object.entries(credentials)) {
        if (value && value !== '********') {
          encryptedCredentials.set(key, encrypt(value));
        }
      }
    }

    const provider = new DeliveryProvider({
      adapterKey,
      isEnabled,
      notes,
      credentials: encryptedCredentials
    });

    await provider.save();
    res.status(201).json({ success: true, provider });
  } catch (error) {
    next(new AppError(500, 'Failed to create provider: ' + error.message));
  }
};

exports.updateProvider = async (req, res, next) => {
  try {
    const { credentials, isEnabled, notes } = req.body;
    const provider = await DeliveryProvider.findById(req.params.id);
    if (!provider) throw new AppError(404, 'Provider not found');

    if (isEnabled !== undefined) provider.isEnabled = isEnabled;
    if (notes !== undefined) provider.notes = notes;

    if (credentials) {
      for (const [key, value] of Object.entries(credentials)) {
        if (value && value !== '********') {
          provider.credentials.set(key, encrypt(value));
        }
      }
    }

    await provider.save();
    res.status(200).json({ success: true, provider });
  } catch (error) {
    next(new AppError(500, 'Failed to update provider'));
  }
};

exports.deleteProvider = async (req, res, next) => {
  try {
    await DeliveryProvider.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Provider deleted' });
  } catch (error) {
    next(new AppError(500, 'Failed to delete provider'));
  }
};

// =================== ZONES ===================
exports.getZones = async (req, res, next) => {
  try {
    const zones = await DeliveryZone.find();
    res.status(200).json({ success: true, zones });
  } catch (error) {
    next(new AppError(500, 'Failed to fetch zones'));
  }
};

exports.createZone = async (req, res, next) => {
  try {
    const zone = new DeliveryZone(req.body);
    await zone.save();
    res.status(201).json({ success: true, zone });
  } catch (error) {
    next(new AppError(500, 'Failed to create zone'));
  }
};

exports.updateZone = async (req, res, next) => {
  try {
    const zone = await DeliveryZone.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!zone) throw new AppError(404, 'Zone not found');
    res.status(200).json({ success: true, zone });
  } catch (error) {
    next(new AppError(500, 'Failed to update zone'));
  }
};

exports.deleteZone = async (req, res, next) => {
  try {
    await DeliveryZone.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Zone deleted' });
  } catch (error) {
    next(new AppError(500, 'Failed to delete zone'));
  }
};

// =================== SHIPPING METHODS ===================
exports.getMethods = async (req, res, next) => {
  try {
    const methods = await ShippingMethod.find().sort({ displayOrder: 1 });
    res.status(200).json({ success: true, methods });
  } catch (error) {
    next(new AppError(500, 'Failed to fetch shipping methods'));
  }
};

exports.createMethod = async (req, res, next) => {
  try {
    const method = new ShippingMethod(req.body);
    await method.save();
    res.status(201).json({ success: true, method });
  } catch (error) {
    next(new AppError(500, 'Failed to create shipping method'));
  }
};

exports.updateMethod = async (req, res, next) => {
  try {
    const method = await ShippingMethod.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!method) throw new AppError(404, 'Shipping method not found');
    res.status(200).json({ success: true, method });
  } catch (error) {
    next(new AppError(500, 'Failed to update shipping method'));
  }
};

exports.deleteMethod = async (req, res, next) => {
  try {
    await ShippingMethod.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Shipping method deleted' });
  } catch (error) {
    next(new AppError(500, 'Failed to delete shipping method'));
  }
};

// =================== ROUTING RULES ===================
exports.getRules = async (req, res, next) => {
  try {
    const rules = await RoutingRule.find()
      .populate('shippingMethodId')
      .populate('action.providerId')
      .populate('conditions.zones')
      .sort({ priority: 1 });
    res.status(200).json({ success: true, rules });
  } catch (error) {
    next(new AppError(500, 'Failed to fetch routing rules'));
  }
};

exports.createRule = async (req, res, next) => {
  try {
    const rule = new RoutingRule(req.body);
    await rule.save();
    res.status(201).json({ success: true, rule });
  } catch (error) {
    next(new AppError(500, 'Failed to create routing rule'));
  }
};

exports.updateRule = async (req, res, next) => {
  try {
    const rule = await RoutingRule.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!rule) throw new AppError(404, 'Routing rule not found');
    res.status(200).json({ success: true, rule });
  } catch (error) {
    next(new AppError(500, 'Failed to update routing rule'));
  }
};

exports.deleteRule = async (req, res, next) => {
  try {
    await RoutingRule.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Routing rule deleted' });
  } catch (error) {
    next(new AppError(500, 'Failed to delete routing rule'));
  }
};
