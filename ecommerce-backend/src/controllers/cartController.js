const mongoose = require('mongoose');
const Cart = require('../models/cart.model');
const Product = require('../models/product.model');
const AppError = require('../utils/AppError');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const CART_POPULATE_CONFIG = {
  path: 'items.product',
  select: 'name slug images skus isPublished isDeleted'
};

const recalculateCart = (cart) => {
  let subtotal = 0;
  let itemCount = 0;

  cart.items.forEach((item) => {
    subtotal += item.priceSnapshot * item.quantity;
    itemCount += item.quantity;
  });

  cart.subtotal = subtotal;
  cart.itemCount = itemCount;
};

const cleanAndPopulateCart = async (cart) => {
  await cart.populate(CART_POPULATE_CONFIG);

  let itemsRemoved = 0;

  cart.items = cart.items.filter(item => {
    const product = item.product;
    if (!product || product.isDeleted || !product.isPublished) {
      itemsRemoved++;
      return false;
    }

    const sku = product?.skus?.find(s => s.sku === item.sku);

    if (!sku) {
      itemsRemoved++;
      return false;
    }

    return true;
  });

  let cartUpdated = false;
  if (itemsRemoved > 0 || cart.isModified()) {
    if (itemsRemoved > 0) {
      recalculateCart(cart);
    }
    await cart.save();
    cartUpdated = true;
  }

  return { cart, removedItems: itemsRemoved, cartUpdated };
};

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.json({ success: true, cart: { items: [], subtotal: 0, itemCount: 0 }, removedItems: 0, cartUpdated: false });
    }

    const result = await cleanAndPopulateCart(cart);
    return res.json({ success: true, ...result });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { product: productId, quantity, sku } = req.body;
    const qty = Number(quantity) || 1;

    if (!productId || !isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    if (qty < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    const product = await Product.findOne({ _id: productId, isPublished: true, isDeleted: false });
    if (!product) {
      return res.status(400).json({ message: 'Product is not available for purchase' });
    }

    // Resolve available stock from the matching SKU, falling back to product.stock
    const targetSkuAdd =
      product.skus?.find(s => s.sku === sku);

    if (!targetSkuAdd) {
      return res.status(400).json({
        message: 'Invalid SKU',
      });
    }

    const availableStockAdd = targetSkuAdd.stock;

    if (availableStockAdd < 1) {
      return res.status(400).json({ message: 'Product is out of stock' });
    }

    const cart = await Cart.findOne({ user: req.user._id }) || new Cart({ user: req.user._id });

    // Find existing item with the exact same variants
    const existingItem = cart.items.find(item =>
      item.product.toString() === productId &&
      item.sku === sku
    );

    const requestedQuantity = existingItem ? existingItem.quantity + qty : qty;

    if (requestedQuantity > availableStockAdd) {
      return res.status(400).json({ message: 'Quantity exceeds available stock' });
    }

    if (existingItem) {
      existingItem.quantity = requestedQuantity;
      existingItem.priceSnapshot = targetSkuAdd.price;
    } else {
      cart.items.push({
        product: product._id,
        sku,
        quantity: qty,
        priceSnapshot: targetSkuAdd.price,
      });
    }

    recalculateCart(cart);
    const result = await cleanAndPopulateCart(cart);

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const qty = Number(quantity);

    if (!isValidObjectId(itemId)) {
      return res.status(400).json({ message: 'Invalid cart item ID' });
    }

    if (!qty || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    const product = await Product.findOne({ _id: item.product, isPublished: true, isDeleted: false });
    if (!product) {
      return res.status(400).json({ message: 'Product is no longer available' });
    }

    // Resolve available stock from the matching SKU, falling back to product.stock
    const targetSkuUpdate = product.skus?.find(
      s => s.sku === item.sku
    );

    if (!targetSkuUpdate) {
      return res.status(400).json({
        message: 'Product SKU is no longer available',
      });
    }

    const availableStockUpdate = targetSkuUpdate.stock;

    if (qty > availableStockUpdate) {
      return res.status(400).json({ message: 'Quantity exceeds available stock' });
    }

    item.quantity = qty;
    item.priceSnapshot = targetSkuUpdate.price;

    recalculateCart(cart);
    const result = await cleanAndPopulateCart(cart);

    return res.json({ success: true, ...result });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const deleteCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    if (!isValidObjectId(itemId)) {
      return res.status(400).json({ message: 'Invalid cart item ID' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    cart.items = cart.items.filter(i => i._id.toString() !== itemId.toString());
    recalculateCart(cart);
    const result = await cleanAndPopulateCart(cart);

    return res.json({ success: true, ...result });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.json({ success: true, cart: { items: [], subtotal: 0, itemCount: 0 }, removedItems: 0, cartUpdated: false });
    }

    cart.items = [];
    cart.subtotal = 0;
    cart.itemCount = 0;
    await cart.save();

    return res.json({ success: true, cart, removedItems: 0, cartUpdated: true });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
};
