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
    const { shippingAddress, paymentMethod, deliveryMethod, notes } = req.body;

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.addressLine1 || !shippingAddress.city || !shippingAddress.state || !shippingAddress.postalCode) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Valid shipping address is required' });
    }

    if (!paymentMethod) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Payment method is required' });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product').session(session);
    if (!cart || !cart.items.length) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Cart is empty or not found' });
    }

    const orderItems = [];
    let subtotal = 0;
    let totalItems = 0;

    for (const cartItem of cart.items) {
      // populate returns the product document on `cartItem.product` if valid
      const product = cartItem.product;
      
      if (!product || !isValidObjectId(product._id)) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: 'Invalid product in cart' });
      }

      if (!product.isPublished) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: `Product ${product.name} is not available` });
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
        productId: product._id,
        productName: product.name,
        slug: product.slug,
        image: product.images && product.images.length > 0 ? product.images[0] : null,
        quantity: cartItem.quantity,
        unitPrice: cartItem.priceSnapshot,
        lineTotal: itemTotal,
        selectedColor: cartItem.selectedColor || null,
        selectedSize: cartItem.selectedSize || null,
      });

      product.stock -= cartItem.quantity;
      await product.save({ session });
    }

    // Backend authoritative pricing calculation
    const shipping = subtotal > 999 || subtotal === 0 ? 0 : 99;
    const discount = 0;
    const tax = 0;
    const total = subtotal + shipping + tax - discount;

    const order = await Order.create(
      [
        {
          customer: {
            userId: req.user._id,
            name: req.user.name,
            email: req.user.email,
            phone: req.user.phone || 'N/A', // Assuming user has a phone field
          },
          shippingAddress: {
            fullName: shippingAddress.fullName,
            phone: shippingAddress.phone || shippingAddress.mobile || 'N/A',
            addressLine1: shippingAddress.addressLine1,
            addressLine2: shippingAddress.addressLine2 || '',
            landmark: shippingAddress.landmark || '',
            city: shippingAddress.city,
            state: shippingAddress.state,
            postalCode: shippingAddress.postalCode || shippingAddress.pincode,
            country: shippingAddress.country || 'India',
          },
          payment: {
            method: paymentMethod,
            provider: null,
            paymentStatus: 'Pending',
          },
          pricing: {
            subtotal,
            shipping,
            tax,
            discount,
            total,
          },
          delivery: {
            deliveryMethod: deliveryMethod || 'Standard',
          },
          notes: notes || '',
          items: orderItems,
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
