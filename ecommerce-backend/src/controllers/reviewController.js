const mongoose = require('mongoose');
const Review = require('../models/review.model');
const Product = require('../models/product.model');
const Order = require('../models/order.model');
const AppError = require('../utils/AppError');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const calculateProductRating = async (productId) => {
  try {
    console.log('[DEBUG] calculateProductRating start for productId:', productId);
    const result = await Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId) } },
      {
        $group: {
          _id: '$product',
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);
    console.log('[DEBUG] calculateProductRating aggregation result:', result);
    return result[0] || { averageRating: 0, totalReviews: 0 };
  } catch (error) {
    console.error('[DEBUG ERROR] calculateProductRating threw exception:', error);
    throw error;
  }
};

const createReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findOne({ _id: productId, isPublished: true, isDeleted: false });
    if (!product) {
      return res.status(404).json({ message: 'Product not found or not published' });
    }

    if (!rating || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
    }

    const existingReview = await Review.findOne({ user: req.user._id, product: productId });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this product' });
    }

    // Verify the user has purchased and received this product
    const hasPurchased = await Order.findOne({
      $or: [
        { 'customer.userId': req.user._id },
        { user: req.user._id }
      ],
      status: 'Delivered',
      'items.productId': productId
    });

    if (!hasPurchased) {
      return res.status(403).json({ message: 'You can only review products from orders that have been delivered to you' });
    }

    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating,
      comment,
    });

    const ratingSummary = await calculateProductRating(productId);
    product.averageRating = ratingSummary.averageRating;
    product.totalReviews = ratingSummary.totalReviews;
    await product.save();

    return res.status(201).json({ success: true, review });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getReviewsForProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findOne({ _id: productId, isPublished: true, isDeleted: false });
    if (!product) {
      return res.status(404).json({ message: 'Product not found or not published' });
    }

    const reviews = await Review.find({ product: productId })
      .populate({ path: 'user', select: 'name' })
      .sort({ createdAt: -1 });

    return res.json({ success: true, reviews });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const updateReview = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({ message: 'Invalid review ID' });
    }

    if (rating !== undefined && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own reviews' });
    }

    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;

    await review.save();

    const ratingSummary = await calculateProductRating(review.product);
    const product = await Product.findById(review.product);
    if (product) {
      product.averageRating = ratingSummary.averageRating;
      product.totalReviews = ratingSummary.totalReviews;
      await product.save();
    }

    return res.json({ success: true, review });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const { reviewId } = req.params;

    if (!isValidObjectId(reviewId)) {
      return res.status(400).json({ message: 'Invalid review ID' });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own review' });
    }

    const productId = review.product;
    await review.deleteOne();

    const ratingSummary = await calculateProductRating(productId);
    const product = await Product.findById(productId);
    if (product) {
      product.averageRating = ratingSummary.averageRating;
      product.totalReviews = ratingSummary.totalReviews;
      await product.save();
    }

    return res.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  createReview,
  getReviewsForProduct,
  updateReview,
  deleteReview,
};
