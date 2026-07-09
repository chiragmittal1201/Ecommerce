const express = require('express');
const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');
const buildUserFilter = require('../utils/userFilter');
const authorizeRoles = require('../middlewares/roleMiddleware');
const auth = require('../middlewares/authMiddleware');
const User = require('../models/user.model');
const { getDashboardMetrics, getCustomerDetails } = require('../controllers/adminController');
const {
  adminGetProducts,
  adminGetProductById,
  adminCreateProduct,
  adminUpdateProduct,
  adminTogglePublish,
  adminDeleteProduct,
} = require('../controllers/adminProductController');
const { createProductValidation, updateProductValidation } = require('../validators/productValidators');
const { validateRequest } = require('../middlewares/validationMiddleware');
const { getPaymentSettings, updatePaymentSettings } = require('../controllers/adminPaymentController');

const router = express.Router();

router.get('/admin-dashboard', auth, authorizeRoles('admin'), getDashboardMetrics);
router.get('/customers/:id', auth, authorizeRoles('admin'), getCustomerDetails);

// Product Management
router.get('/products', auth, authorizeRoles('admin'), adminGetProducts);
router.get('/products/:id', auth, authorizeRoles('admin'), adminGetProductById);
router.post('/products', auth, authorizeRoles('admin'), createProductValidation, validateRequest, adminCreateProduct);
router.put('/products/:id', auth, authorizeRoles('admin'), updateProductValidation, validateRequest, adminUpdateProduct);
router.patch('/products/:id/publish', auth, authorizeRoles('admin'), adminTogglePublish);
router.delete('/products/:id', auth, authorizeRoles('admin'), adminDeleteProduct);

// Payment Settings
router.get('/payment-settings', auth, authorizeRoles('admin'), getPaymentSettings);
router.put('/payment-settings', auth, authorizeRoles('admin'), updatePaymentSettings);

router.get('/all-users', auth, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const filter = buildUserFilter(req.query);
    const users = await User.find(filter).select('-password');
    return res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

router.put('/change-password/:id', auth, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({
        message: 'New Password is required',
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

module.exports = router;
