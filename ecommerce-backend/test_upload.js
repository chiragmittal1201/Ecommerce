const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const imgPath = path.join(__dirname, 'dummy.png');
fs.writeFileSync(imgPath, 'dummy data');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const User = require('./src/models/user.model');
  const Product = require('./src/models/product.model');
  const admin = await User.findOne({ role: 'admin' });
  const product = await Product.findOne({ isDeleted: { $ne: true } });
  
  if (!product) { console.log('No product found'); return mongoose.disconnect(); }
  
  const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  
  const formData = new FormData();
  const fileData = new Blob([fs.readFileSync(imgPath)], { type: 'image/png' });
  formData.append('image', fileData, 'dummy.png');
  
  console.log('Testing upload to product:', product._id);
  try {
    const res = await fetch('http://localhost:8000/api/admin/products/' + product._id + '/images', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token },
      body: formData
    });
    
    const body = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', body);
  } catch (err) {
    console.log('Fetch Error:', err);
  }
  
  fs.unlinkSync(imgPath);
  mongoose.disconnect();
}).catch(e => console.error(e));
