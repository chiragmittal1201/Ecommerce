const express = require('express');
const auth = require('../middlewares/authMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');
const {
  createReviewValidation,
  updateReviewValidation,
} = require('../validators/reviewValidators');
const {
  createReview,
  getReviewsForProduct,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');

const router = express.Router();

router.post('/:productId', auth, createReviewValidation, validateRequest, createReview);
router.get('/product/:productId', getReviewsForProduct);
router.put('/:reviewId', auth, updateReviewValidation, validateRequest, updateReview);
router.delete('/:reviewId', auth, deleteReview);

module.exports = router;
