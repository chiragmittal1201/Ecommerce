const mongoose = require('mongoose');
const User = require('./src/models/user.model');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce').then(async () => {
  const existingUser = await User.findOne({ email: 'test@example.com' });
  if (existingUser) {
    console.log('User already exists. You can login with test@example.com and password Test1234!');
    process.exit(0);
  }

  const user = new User({
    name: 'Test User',
    email: 'test@example.com',
    password: 'Test1234!', // Note: usually should be hashed, but let's hash it properly
    phone: '9876543210',
    isVerified: true,
    role: 'customer'
  });
  
  const bcrypt = require('bcryptjs');
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(user.password, salt);
  
  await user.save();
  console.log('User created! Login with test@example.com and Test1234!');
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
