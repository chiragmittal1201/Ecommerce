const { body, param } = require('express-validator');

const createProductValidation = [
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').trim().notEmpty().withMessage('Category ID is required'),
  body('category').isMongoId().withMessage('Valid category ID is required'),
  body('subcategory').trim().notEmpty().withMessage('Subcategory ID is required'),
  body('subcategory').isMongoId().withMessage('Valid subcategory ID is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('reorderLevel').optional().isInt({ min: 0 }).withMessage('Reorder level must be a non-negative integer'),
  body('compareAtPrice').optional().isFloat({ min: 0 }).withMessage('Compare at price must be a non-negative number'),
  body('costPrice').optional().isFloat({ min: 0 }).withMessage('Cost price must be a non-negative number'),
  body('weight').optional().isFloat({ min: 0 }).withMessage('Weight must be a non-negative number'),
  body('inventoryStatus').optional().isIn(['in-stock', 'low-stock', 'out-of-stock', 'discontinued']).withMessage('Invalid inventory status'),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be boolean'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be boolean'),
];

const updateProductValidation = [
  param('id').trim().notEmpty().withMessage('Product ID is required'),
  param('id').isMongoId().withMessage('Valid product ID is required'),
  body('sku').optional().trim().notEmpty().withMessage('SKU cannot be empty'),
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('category').optional().isMongoId().withMessage('Valid category ID is required'),
  body('subcategory').optional().isMongoId().withMessage('Valid subcategory ID is required'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('reorderLevel').optional().isInt({ min: 0 }).withMessage('Reorder level must be a non-negative integer'),
  body('compareAtPrice').optional().isFloat({ min: 0 }).withMessage('Compare at price must be a non-negative number'),
  body('costPrice').optional().isFloat({ min: 0 }).withMessage('Cost price must be a non-negative number'),
  body('weight').optional().isFloat({ min: 0 }).withMessage('Weight must be a non-negative number'),
  body('inventoryStatus').optional().isIn(['in-stock', 'low-stock', 'out-of-stock', 'discontinued']).withMessage('Invalid inventory status'),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be boolean'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be boolean'),
];

module.exports = {
  createProductValidation,
  updateProductValidation,
};
