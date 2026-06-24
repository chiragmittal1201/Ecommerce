const { body, param } = require('express-validator');

const createReviewValidation = [
  param('productId').trim().notEmpty().withMessage('Product ID is required'),
  param('productId').isMongoId().withMessage('Valid product ID is required'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('comment').optional().trim(),
];

const updateReviewValidation = [
  param('reviewId').trim().notEmpty().withMessage('Review ID is required'),
  param('reviewId').isMongoId().withMessage('Valid review ID is required'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('comment').optional().trim(),
];

module.exports = {
  createReviewValidation,
  updateReviewValidation,
};
