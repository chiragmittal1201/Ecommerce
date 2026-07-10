const mongoose = require('mongoose');
const User = require('./src/models/user.model');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecommerce-backend').then(async () => {
  let admin = await User.findOne({ email: 'admin@example.com' });
  const bcrypt = require('bcryptjs');
  const salt = await bcrypt.genSalt(10);
  const password = await bcrypt.hash('admin123', salt);
  if (!admin) {
    admin = new User({
      name: 'Admin',
      email: 'admin@example.com',
      password: password,
      phone: '1234567890',
      isVerified: true,
      role: 'admin'
    });
    await admin.save();
    console.log('Admin created!');
  } else {
    admin.role = 'admin';
    admin.password = password;
    await admin.save();
    console.log('Admin updated!');
  }
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
