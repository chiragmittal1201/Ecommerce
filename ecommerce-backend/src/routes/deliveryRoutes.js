const express = require('express');
const router = express.Router();
const ShippingMethod = require('../models/shippingMethod.model');
const AppError = require('../utils/AppError');

// GET /api/delivery/methods
// Returns available fixed-rate shipping methods for the checkout page
router.get('/methods', async (req, res, next) => {
  try {
    const methods = await ShippingMethod.find({ isEnabled: true }).sort({ displayOrder: 1 });
    
    // In Phase 1 we return fixed rates directly. 
    // In the future, this would call DeliveryService.getAvailableMethods(cart, address)
    // to calculate dynamic rates via providers.

    res.status(200).json({ success: true, methods });
  } catch (error) {
    next(new AppError(500, 'Failed to fetch shipping methods'));
  }
});

module.exports = router;
