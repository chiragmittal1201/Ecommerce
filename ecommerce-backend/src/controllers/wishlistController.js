const mongoose = require('mongoose');
const Wishlist = require('../models/wishlist.model');
const Product = require('../models/product.model');
const AppError = require('../utils/AppError');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findOne({ _id: productId, isPublished: true, isDeleted: false });
    if (!product) {
      return res.status(404).json({ message: 'Product not found or not published' });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, items: [] });
    }

    const alreadyExists = wishlist.items.some((item) => item.product.toString() === productId);
    if (alreadyExists) {
      return res.status(400).json({ message: 'Product already in wishlist' });
    }

    wishlist.items.push({ product: productId });
    await wishlist.save();

    return res.status(201).json({ success: true, message: 'Product added to wishlist', wishlist });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name sku price stock isPublished images',
    });

    return res.json({ success: true, wishlist: wishlist || { user: req.user._id, items: [] } });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }

    const itemIndex = wishlist.items.findIndex((item) => item.product.toString() === productId);
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Product not in wishlist' });
    }

    wishlist.items.splice(itemIndex, 1);
    await wishlist.save();

    return res.json({ success: true, message: 'Product removed from wishlist', wishlist });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
};
