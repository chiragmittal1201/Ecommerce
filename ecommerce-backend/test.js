const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const Product = require('./src/models/product.model');
  const Order = require('./src/models/order.model');
  const User = require('./src/models/user.model');
  
  const products = await Product.find({}).lean();
  console.log('=== PRODUCTS ===');
  products.forEach(p => {
    console.log(p._id, '| Name:', p.name, '| isDeleted:', p.isDeleted, '| isPublished:', p.isPublished, '| category:', p.category);
  });
  
  const customerId = '6a3a7c573db732d8ed058faf'; // dhiraj
  const customerOrders = await Order.find({ user: new mongoose.Types.ObjectId(customerId) }).lean();
  console.log('\n=== ORDERS FOR CUSTOMER ===');
  console.log('Count:', customerOrders.length);
  
  const customerOrderQuery = {
    $or: [
      { 'customer.userId': new mongoose.Types.ObjectId(customerId) },
      { user: new mongoose.Types.ObjectId(customerId) }
    ]
  };
  
  try {
    const statsAggr = await Order.aggregate([
      { $match: { ...customerOrderQuery, status: { $nin: ['Cancelled', 'Returned'] } } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: { $ifNull: ['$pricing.total', '$subtotal'] } },
          lastOrderDate: { $max: '$createdAt' }
        }
      }
    ]);
    console.log('Aggregation result:', JSON.stringify(statsAggr));
  } catch(e) {
    console.error('Aggregation error:', e.message);
  }

  mongoose.disconnect();
}).catch(e => console.error(e));
