const RoutingRule = require('../../models/routingRule.model');
const DeliverySettings = require('../../models/deliverySettings.model');

class RoutingEngine {
  /**
   * Resolves a shipping method and order context to a specific delivery provider.
   * @param {ObjectId} shippingMethodId
   * @param {Object} orderContext { totalAmount, totalWeight, destinationPincode, destinationState }
   * @returns {Promise<ObjectId>} providerId
   */
  async resolve(shippingMethodId, orderContext) {
    const { totalAmount = 0, totalWeight = 0, destinationPincode, destinationState } = orderContext;

    // 1. Fetch active rules for this shipping method, sorted by priority (lowest first)
    const rules = await RoutingRule.find({
      shippingMethodId,
      isEnabled: true,
    }).sort({ priority: 1 }).populate('conditions.zones');

    for (const rule of rules) {
      if (this.evaluateConditions(rule.conditions, orderContext)) {
        if (rule.action.type === 'fixed_provider' && rule.action.providerId) {
          return rule.action.providerId;
        }
        // Future: handle 'cheapest' or 'fastest' actions by dynamically querying providers
      }
    }

    // 2. Fallback to global settings if no rules match
    const settings = await DeliverySettings.findOne();
    if (settings && settings.fallbackProvider) {
      return settings.fallbackProvider;
    }

    throw new Error('No valid routing rule matched and no fallback provider is configured.');
  }

  /**
   * Evaluates if the order context matches the rule conditions.
   */
  evaluateConditions(conditions, orderContext) {
    const { totalAmount, totalWeight, destinationPincode, destinationState } = orderContext;

    // Order Value constraints
    if (conditions.minOrderValue && totalAmount < conditions.minOrderValue) return false;
    if (conditions.maxOrderValue && totalAmount > conditions.maxOrderValue) return false;

    // Weight constraints
    if (conditions.minWeight && totalWeight < conditions.minWeight) return false;
    if (conditions.maxWeight && totalWeight > conditions.maxWeight) return false;

    // Zone constraints
    if (conditions.zones && conditions.zones.length > 0) {
      let zoneMatched = false;
      for (const zone of conditions.zones) {
        if (this.matchesZone(zone, destinationPincode, destinationState)) {
          zoneMatched = true;
          break;
        }
      }
      if (!zoneMatched) return false;
    }

    return true; // All active conditions passed
  }

  matchesZone(zone, pincode, state) {
    if (zone.type === 'pincodes' && zone.pincodes.includes(pincode)) return true;
    if (zone.type === 'states' && zone.states.includes(state)) return true;
    // Simplification for international/countries
    if (zone.type === 'countries' || zone.type === 'international') return true; 

    return false;
  }
}

module.exports = new RoutingEngine();
