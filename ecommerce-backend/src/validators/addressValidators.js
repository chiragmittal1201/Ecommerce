const { body } = require('express-validator');

const addressValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid 10-digit Indian phone number starting with 6-9'),
  
  body('addressLine1')
    .trim()
    .notEmpty()
    .withMessage('Address Line 1 is required'),
    
  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
    
  body('state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
    
  body('postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required')
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage('Please provide a valid 6-digit Indian PIN code'),
    
  body('addressType')
    .optional()
    .isIn(['Home', 'Work', 'Other'])
    .withMessage('Address type must be Home, Work, or Other'),
    
  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean value')
];

module.exports = {
  addressValidation,
};
