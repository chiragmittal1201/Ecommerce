const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce-backend').then(async () => {
  const Product = require('./src/models/product.model');
  const products = await Product.find({ isDeleted: { $ne: true } }).lean();
  const results = [];
  
  for (const p of products) {
    if (!p.images || p.images.length === 0) {
      results.push({ name: p.name, images: [] });
      continue;
    }
    const pData = { name: p.name, images: [] };
    for (const img of p.images) {
      // img.path is like '/uploads/products/123-image.webp'
      // We need absolute path relative to ecommerce-backend root
      const relativePath = img.path.replace(/^[\/\\]/, '');
      const absolutePath = path.join(__dirname, relativePath);
      
      const data = {
        path: img.path,
        isPrimary: img.isPrimary,
        exists: 'No',
        size: 0,
        dimensions: 'N/A',
        valid: 'No'
      };
      
      if (fs.existsSync(absolutePath)) {
        data.exists = 'Yes';
        const stat = fs.statSync(absolutePath);
        data.size = stat.size;
        
        try {
          const meta = await sharp(absolutePath).metadata();
          data.dimensions = meta.width + 'x' + meta.height;
          // Valid if sharp can parse it and it has > 1x1 dimensions (wait, the requirement says "is valid image?")
          // We can check if width and height > 0
          data.valid = 'Yes';
        } catch (e) {
          data.valid = 'No (Error: ' + e.message + ')';
        }
      }
      pData.images.push(data);
    }
    results.push(pData);
  }
  
  console.log(JSON.stringify(results, null, 2));
  mongoose.disconnect();
}).catch(e => console.error(e));
