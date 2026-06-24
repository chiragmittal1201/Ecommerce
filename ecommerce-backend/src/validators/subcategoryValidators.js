const { body, param } = require('express-validator');

const createSubcategoryValidation = [
  body('category').trim().notEmpty().withMessage('Category ID is required'),
  body('category').isMongoId().withMessage('Valid category ID is required'),
  body('name').trim().notEmpty().withMessage('Subcategory name is required'),
  body('description').optional().trim(),
  body('sortOrder').optional().isInt({ min: 0 }).withMessage('Sort order must be a positive integer'),
];

const updateSubcategoryValidation = [
  param('id').trim().notEmpty().withMessage('Subcategory ID is required'),
  param('id').isMongoId().withMessage('Valid subcategory ID is required'),
  body('category').optional().isMongoId().withMessage('Valid category ID is required'),
  body('name').optional().trim().notEmpty().withMessage('Subcategory name cannot be empty'),
  body('description').optional().trim(),
  body('sortOrder').optional().isInt({ min: 0 }).withMessage('Sort order must be a positive integer'),
];

module.exports = {
  createSubcategoryValidation,
  updateSubcategoryValidation,
};
