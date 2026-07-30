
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
    console.log("===== CREATE ORDER CALLED =====");
    console.log("Time:", new Date().toISOString());
    console.log("User:", req.user._id.toString());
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

    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name slug images skus stock salesCount isPublished'
    }).session(session);
    if (!cart || !cart.items.length) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Cart is empty or not found' });
    }

    const orderItems = [];
    let subtotal = 0;
    let totalItems = 0;

    console.log("Cart items count:", cart.items.length);
    console.log(
      cart.items.map(item => ({
        sku: item.sku,
        qty: item.quantity
      }))
    );
    for (const cartItem of cart.items) {
      console.log("Loop started for:", cartItem.sku);
      // populate returns the product document on `cartItem.product` if valid
      const product = await Product.findById(cartItem.product._id).session(session);

      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: "Product not found" });
      }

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

      // Resolve available stock from the matching SKU, falling back to product.stock
      const targetSkuOrder = product.skus?.find(
        s => s.sku === cartItem.sku
      );

      if (!targetSkuOrder) {
        await session.abortTransaction();
        session.endSession();

        return res.status(400).json({
          message: `SKU not found for ${product.name}`,
        });
      }

      const availableStockOrder = targetSkuOrder.stock;

      if (cartItem.quantity > availableStockOrder) {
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
        image:
          targetSkuOrder.images?.find(i => i.isPrimary)?.path ||
          targetSkuOrder.images?.[0]?.path ||
          product.images?.find(i => i.isPrimary)?.path ||
          product.images?.[0]?.path ||
          null,
        sku: cartItem.sku,
        quantity: cartItem.quantity,
        unitPrice: targetSkuOrder.price,
        lineTotal: targetSkuOrder.price * cartItem.quantity,
        primaryVariantValue: targetSkuOrder.primaryValue || null,
        subVariantValue: targetSkuOrder.subValue || null,
      });
      console.log(
        "Deducting",
        cartItem.quantity,
        "from",
        targetSkuOrder.sku,
        "Current stock:",
        targetSkuOrder.stock
      );

      targetSkuOrder.stock -= cartItem.quantity;

      product.stock = product.skus.reduce(
        (total, sku) => total + sku.stock,
        0
      );

      product.salesCount += cartItem.quantity;

      console.log("Before save:", targetSkuOrder.sku, targetSkuOrder.stock);

      await product.save({ session });

      const verifyProduct = await Product.findById(product._id);

      const savedSku = verifyProduct.skus.find(
        s => s.sku === targetSkuOrder.sku
      );

      console.log("After save:", savedSku.sku, savedSku.stock);

    }

    // Backend authoritative pricing calculation
    const ShippingMethod = require('../models/shippingMethod.model');
    const method = await ShippingMethod.findById(deliveryMethod);
    let shipping = 0;

    if (method && method.rate && method.rate.amount) {
      if (!method.rate.isFreeAbove || subtotal < method.rate.isFreeAbove) {
        shipping = method.rate.amount;
      }
    } else if (!method) {
      // Fallback for old orders or missing method
      shipping = subtotal > 999 || subtotal === 0 ? 0 : 99;
    }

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
            shippingMethodId: deliveryMethod, // In new architecture, this is the ShippingMethod ObjectId
            status: 'pending'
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
    const verifyProduct = await Product.findById(verifyProductId);

    const verifySku = verifyProduct.skus.find(
      s => s.sku === verifySkuCode
      );

      console.log("AFTER COMMIT:", verifySku.stock);
    session.endSession();

    return res.status(201).json({
      success: true,
      order: order[0]
    });
  } catch (error) {
    console.log('ORDER ERROR:', error);

    await session.abortTransaction();
    session.endSession();

    return next(new AppError(500, 'Internal server error'));
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const query = {
      $or: [
        { 'customer.userId': req.user._id },
        { user: req.user._id }
      ]
    };
    const orders = await Order.find(query).sort({ createdAt: -1 });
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

    const query = {
      _id: id,
      $or: [
        { 'customer.userId': req.user._id },
        { user: req.user._id }
      ]
    };
    const order = await Order.findOne(query);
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
    const { page = 1, limit = 20, search, status, startDate, endDate, sort } = req.query;

    const query = {};

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      const orConditions = [
        { 'customer.name': searchRegex },
        { 'customer.email': searchRegex }
      ];
      if (isValidObjectId(search)) {
        orConditions.push({ _id: search });
      }
      query.$or = orConditions;
    }

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    let sortOption = { createdAt: -1 }; // latest by default
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    else if (sort === 'amount-high') sortOption = { 'pricing.total': -1 };
    else if (sort === 'amount-low') sortOption = { 'pricing.total': 1 };

    const pageNumber = Math.max(1, parseInt(page, 10));
    const pageSize = Math.max(1, parseInt(limit, 10));
    const skip = (pageNumber - 1) * pageSize;

    const [orders, totalItems] = await Promise.all([
      Order.find(query).sort(sortOption).skip(skip).limit(pageSize).lean(),
      Order.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalItems / pageSize);

    return res.json({
      success: true,
      orders,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        totalItems,
        totalPages,
        hasNext: pageNumber < totalPages,
        hasPrevious: pageNumber > 1
      }
    });
  } catch (error) {
    console.error('getOrders Error:', error);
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

    // Use lean() to read the current status without triggering full schema validation
    const existingOrder = await Order.findById(id).select('status').lean();
    if (!existingOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const allowed = STATUS_TRANSITIONS[existingOrder.status] || [];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status change from ${existingOrder.status} to ${status} is not allowed` });
    }

    // Use findByIdAndUpdate to atomically set only the status field.
    // This avoids triggering full-document Mongoose validation which would
    // fail on legacy orders that lack required sub-document fields.
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true, runValidators: false }
    );

    return res.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error('updateOrderStatus Error:', error);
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
