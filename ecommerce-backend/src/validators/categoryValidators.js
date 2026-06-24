const { body, param } = require('express-validator');

const createCategoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('description').optional().trim(),
  body('metaTitle').optional().trim(),
  body('metaDescription').optional().trim(),
];

const updateCategoryValidation = [
  param('id').trim().notEmpty().withMessage('Category ID is required'),
  body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty'),
  body('description').optional().trim(),
  body('metaTitle').optional().trim(),
  body('metaDescription').optional().trim(),
];

module.exports = {
  createCategoryValidation,
  updateCategoryValidation,
};
