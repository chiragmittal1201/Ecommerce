const mongoose = require('mongoose');

const Order = require('../models/order.model');
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const User = require('../models/user.model');
const Address = require('../models/address.model');
const Wishlist = require('../models/wishlist.model');
const Cart = require('../models/cart.model');
const AppError = require('../utils/AppError');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getDashboardMetrics = async (req, res, next) => {
  try {
    // 1. Order Status Counts & Total Revenue & Total Orders
    const orderAggregations = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: { $ifNull: ['$pricing.total', '$subtotal'] } }
        }
      }
    ]);

    let totalRevenue = 0;
    let totalOrders = 0;
    const orderStatus = {
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      returned: 0
    };

    orderAggregations.forEach(agg => {
      const statusKey = agg._id.toLowerCase();
      if (orderStatus[statusKey] !== undefined) {
        orderStatus[statusKey] = agg.count;
      }
      totalOrders += agg.count;
      if (agg._id !== 'Cancelled' && agg._id !== 'Returned') {
        totalRevenue += agg.revenue;
      }
    });

    // 2. Simple Counts
    const [totalCustomers, totalProducts, totalCategories] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ isDeleted: false }),
      Category.countDocuments()
    ]);

    // 3. Low Stock Products
    const lowStockProducts = await Product.find({ stock: { $lte: 5 }, isDeleted: false })
      .select('name stock images')
      .limit(10)
      .lean();

    const formattedLowStock = lowStockProducts.map(p => ({
      id: p._id,
      name: p.name,
      stock: p.stock,
      image: p.images && p.images.length > 0 ? p.images[0] : null
    }));

    // 4. Recent Orders
    const recentOrdersDb = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('customer.userId', 'name')
      .lean();

    const recentOrders = recentOrdersDb.map(o => ({
      id: o._id,
      customerName: o.customer?.name || o.user?.name || 'Unknown',
      total: o.pricing?.total || o.subtotal || 0,
      status: o.status,
      createdAt: o.createdAt
    }));

    // 5. Monthly Revenue (Last 12 Months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyAggregations = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: twelveMonthsAgo },
          status: { $nin: ['Cancelled', 'Returned'] }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: { $ifNull: ['$pricing.total', '$subtotal'] } },
          orders: { $sum: 1 }
        }
      },
      {
        $sort: {
          '_id.year': 1,
          '_id.month': 1
        }
      }
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // Fill in 0 for empty months
    const monthlyRevenueMap = {};
    monthlyAggregations.forEach(agg => {
      const key = `${agg._id.year}-${agg._id.month}`;
      monthlyRevenueMap[key] = { revenue: agg.revenue, orders: agg.orders };
    });

    const monthlyRevenue = [];
    const tempDate = new Date(twelveMonthsAgo);
    for (let i = 0; i < 12; i++) {
      const y = tempDate.getFullYear();
      const m = tempDate.getMonth() + 1;
      const key = `${y}-${m}`;
      monthlyRevenue.push({
        month: monthNames[m - 1],
        year: y, // added for sorting internally if needed, but not required in output
        revenue: monthlyRevenueMap[key] ? monthlyRevenueMap[key].revenue : 0,
        orders: monthlyRevenueMap[key] ? monthlyRevenueMap[key].orders : 0
      });
      tempDate.setMonth(tempDate.getMonth() + 1);
    }
    
    // 6. Unread Contact Messages
    const ContactMessage = require('../models/contactMessage.model');
    const unreadContactMessages = await ContactMessage.countDocuments({ status: 'Unread', isDeleted: false });

    return res.json({
      success: true,
      dashboard: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        totalCategories,
        unreadContactMessages,
        orderStatus,
        lowStockProducts: formattedLowStock,
        recentOrders,
        monthlyRevenue
      }
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: 'Internal server error processing dashboard metrics', error: error.stack || error.toString() });
  }
};

const getCustomerDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid customer ID' });
    }

    const user = await User.findById(id).select('-password').lean();

    if (!user) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Build a query that handles both legacy orders (flat `user` field) and
    // new orders (nested `customer.userId` field) so stats work regardless of schema version.
    const customerOrderQuery = {
      $or: [
        { 'customer.userId': new mongoose.Types.ObjectId(id) },
        { user: new mongoose.Types.ObjectId(id) }
      ]
    };

    // Parallel fetches for performance
    const [
      addresses,
      wishlist,
      cart,
      recentOrdersDb,
      statsAggr
    ] = await Promise.all([
      Address.find({ user: id }).lean(),
      Wishlist.findOne({ user: id }).lean(),
      Cart.findOne({ user: id }).lean(),
      Order.find(customerOrderQuery)
        .sort({ createdAt: -1 })
        .limit(5)
        .select('pricing subtotal status createdAt items')
        .lean(),
      Order.aggregate([
        { $match: { ...customerOrderQuery, status: { $nin: ['Cancelled', 'Returned'] } } },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalSpent: { $sum: { $ifNull: ['$pricing.total', '$subtotal'] } },
            lastOrderDate: { $max: '$createdAt' }
          }
        }
      ])
    ]);

    const stats = statsAggr.length > 0 ? statsAggr[0] : { totalOrders: 0, totalSpent: 0, lastOrderDate: null };
    const averageOrderValue = stats.totalOrders > 0 ? stats.totalSpent / stats.totalOrders : 0;

    const recentOrders = recentOrdersDb.map(o => ({
      id: o._id,
      total: o.pricing?.total ?? o.subtotal ?? 0,
      status: o.status,
      createdAt: o.createdAt,
      itemsCount: o.items ? o.items.length : 0
    }));

    return res.json({
      success: true,
      customer: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || null,
        role: user.role,
        createdAt: user.createdAt,
        addresses: addresses || [],
        wishlistCount: wishlist && wishlist.items ? wishlist.items.length : 0,
        cartItems: cart && cart.itemCount ? cart.itemCount : 0,
        statistics: {
          totalOrders: stats.totalOrders,
          totalSpent: stats.totalSpent,
          averageOrderValue: averageOrderValue,
          lastOrderDate: stats.lastOrderDate
        },
        recentOrders
      }
    });

  } catch (error) {
    console.error('Customer Details Error:', error);
    return next(new AppError(500, 'Internal server error processing customer details'));
  }
};

module.exports = {
  getDashboardMetrics,
  getCustomerDetails
};
