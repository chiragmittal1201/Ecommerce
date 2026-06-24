const mongoose = require('mongoose');
const Cart = require('../models/cart.model');
const Order = require('../models/order.model');
const Product = require('../models/product.model');
const AppError = require('../utils/AppError');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const STATUS_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered', 'Returned'],
  Delivered: [],
  Cancelled: [],
  Returned: [],
};

const createOrder = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const cart = await Cart.findOne({ user: req.user._id }).session(session);
    if (!cart || !cart.items.length) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Cart is empty or not found' });
    }

    const orderItems = [];
    let subtotal = 0;
    let totalItems = 0;

    for (const cartItem of cart.items) {
      if (!isValidObjectId(cartItem.product)) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: 'Invalid product in cart' });
      }

      const product = await Product.findOne({ _id: cartItem.product, isPublished: true }).session(session);
      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: `Product ${cartItem.product} is not available` });
      }

      if (cartItem.quantity > product.stock) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: `Insufficient stock for product ${product.name}` });
      }

      const itemTotal = cartItem.quantity * cartItem.priceSnapshot;
      subtotal += itemTotal;
      totalItems += cartItem.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        sku: product.sku,
        quantity: cartItem.quantity,
        priceSnapshot: cartItem.priceSnapshot,
      });

      product.stock -= cartItem.quantity;
      await product.save({ session });
    }

    const order = await Order.create(
      [
        {
          user: req.user._id,
          items: orderItems,
          subtotal,
          totalItems,
          status: 'Pending',
        },
      ],
      { session }
    );

    cart.items = [];
    cart.subtotal = 0;
    cart.itemCount = 0;
    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({ success: true, order: order[0] });
  } catch (error) {
    console.log('ORDER ERROR:', error);

    await session.abortTransaction();
    session.endSession();

    return next(new AppError(500, 'Internal server error'));
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, orders });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const order = await Order.findOne({ _id: id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.json({ success: true, order });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.json({ success: true, orders });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    if (!status || !Object.keys(STATUS_TRANSITIONS).includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const allowed = STATUS_TRANSITIONS[order.status] || [];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status change from ${order.status} to ${status} is not allowed` });
    }

    order.status = status;
    await order.save();

    return res.json({ success: true, order });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getOrders,
  updateOrderStatus,
};
