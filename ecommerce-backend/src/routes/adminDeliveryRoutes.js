const express = require('express');
const router = express.Router();
const adminDeliveryController = require('../controllers/adminDeliveryController');
const auth = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');

router.use(auth, authorizeRoles('admin'));

// Adapters
router.get('/adapters', adminDeliveryController.getAdapters);

// Settings
router.get('/settings', adminDeliveryController.getSettings);
router.put('/settings', adminDeliveryController.updateSettings);

// Providers
router.get('/providers', adminDeliveryController.getProviders);
router.post('/providers', adminDeliveryController.createProvider);
router.put('/providers/:id', adminDeliveryController.updateProvider);
router.delete('/providers/:id', adminDeliveryController.deleteProvider);

// Zones
router.get('/zones', adminDeliveryController.getZones);
router.post('/zones', adminDeliveryController.createZone);
router.put('/zones/:id', adminDeliveryController.updateZone);
router.delete('/zones/:id', adminDeliveryController.deleteZone);

// Methods
router.get('/methods', adminDeliveryController.getMethods);
router.post('/methods', adminDeliveryController.createMethod);
router.put('/methods/:id', adminDeliveryController.updateMethod);
router.delete('/methods/:id', adminDeliveryController.deleteMethod);

// Rules
router.get('/rules', adminDeliveryController.getRules);
router.post('/rules', adminDeliveryController.createRule);
router.put('/rules/:id', adminDeliveryController.updateRule);
router.delete('/rules/:id', adminDeliveryController.deleteRule);

module.exports = router;
