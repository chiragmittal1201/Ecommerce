const { body, param } = require('express-validator');

const loginValidation = [
  body('emailOrPhone').trim().notEmpty().withMessage('Email or phone is required'),
  body('password').trim().notEmpty().withMessage('Password is required'),
];

const signupValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('password')
    .trim()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];

const forgotPasswordValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required'),
];

const resetPasswordValidation = [
  param('token').trim().notEmpty().withMessage('Reset token is required'),
  body('newPassword')
    .trim()
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

module.exports = {
  loginValidation,
  signupValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
};
