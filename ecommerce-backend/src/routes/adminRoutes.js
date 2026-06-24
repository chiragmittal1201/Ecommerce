const express = require('express');
const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');
const buildUserFilter = require('../utils/userFilter');
const authorizeRoles = require('../middlewares/roleMiddleware');
const auth = require('../middlewares/authMiddleware');
const User = require('../models/user.model');

const router = express.Router();

router.get('/admin-dashboard', auth, authorizeRoles('admin'), async (req, res) => {
  return res.json({
    success: true,
    message: 'Welcome Admin Dashboard',
    user: req.user,
  });
});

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
