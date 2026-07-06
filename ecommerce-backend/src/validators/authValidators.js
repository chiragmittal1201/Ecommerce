const { body, param } = require('express-validator');

const loginValidation = [
  body('emailOrPhone').trim().notEmpty().withMessage('Email or phone is required'),
  body('password').trim().notEmpty().withMessage('Password is required'),
];

const signupValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid 10-digit Indian phone number starting with 6-9'),
  body('password')
    .trim()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
];

const forgotPasswordValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required'),
];

const resetPasswordValidation = [
  param('token').trim().notEmpty().withMessage('Reset token is required'),
  body('newPassword')
    .trim()
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long'),
];

const changePasswordValidation = [
  body('currentPassword').trim().notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .trim()
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long'),
];

module.exports = {
  loginValidation,
  signupValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
};
