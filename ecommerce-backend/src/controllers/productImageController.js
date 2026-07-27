const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const mongoose = require('mongoose');
const Product = require('../models/product.model');
const AppError = require('../utils/AppError');

const UPLOAD_DIR = path.join(__dirname, '../../uploads/products');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getSafeFilename = (originalName) => {
  const name = path.basename(originalName);
  const timestamp = Date.now();
  const sanitized = name.replace(/[^a-zA-Z0-9.-]/g, '-');
  return `${timestamp}-${sanitized}`;
};

const uploadProductImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const rawName = req.file.originalname;
    const safeName = getSafeFilename(rawName);
    const targetName = `${path.parse(safeName).name}.webp`;
    const targetPath = path.join(UPLOAD_DIR, targetName);

    await sharp(req.file.buffer)
      .webp({ quality: 80 })
      .toFile(targetPath);

    const imageRecord = {
      path: `/uploads/products/${targetName}`,
      altText: req.body.altText || '',
      isPrimary: req.body.isPrimary === 'true' || req.body.isPrimary === true,
      sortOrder: req.body.sortOrder ? Number(req.body.sortOrder) : 0,
    };

    const variantId = req.body.variantId;
    let targetImagesList = product.images;

    if (variantId && product.hasVariants) {
      const variant = product.variants.id(variantId);
      if (!variant) return res.status(404).json({ message: 'Variant not found' });
      targetImagesList = variant.images;
    }

    if (imageRecord.isPrimary) {
      targetImagesList.forEach(img => { img.isPrimary = false; });
    }

    targetImagesList.push(imageRecord);
    await product.save();

    return res.status(201).json({ success: true, image: imageRecord });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const deleteProductImage = async (req, res, next) => {
  try {
    const { id, imageId } = req.params;
    if (!isValidObjectId(id) || !isValidObjectId(imageId)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const variantId = req.query.variantId;
    let targetImagesList = product.images;

    if (variantId && product.hasVariants) {
      const variant = product.variants.id(variantId);
      if (!variant) return res.status(404).json({ message: 'Variant not found' });
      targetImagesList = variant.images;
    }

    const image = targetImagesList.id(imageId);
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }

    const filePath = path.join(__dirname, '../../', image.path.replace(/^\//, ''));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    image.remove();
    await product.save();

    return res.json({ success: true, message: 'Image deleted successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const setPrimaryImage = async (req, res, next) => {
  try {
    const { id, imageId } = req.params;
    if (!isValidObjectId(id) || !isValidObjectId(imageId)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const variantId = req.query.variantId;
    let targetImagesList = product.images;

    if (variantId && product.hasVariants) {
      const variant = product.variants.id(variantId);
      if (!variant) return res.status(404).json({ message: 'Variant not found' });
      targetImagesList = variant.images;
    }

    const image = targetImagesList.id(imageId);
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }

    targetImagesList.forEach(img => {
      img.isPrimary = img._id.toString() === imageId;
    });

    await product.save();

    return res.json({ success: true, message: 'Primary image updated successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  uploadProductImage,
  deleteProductImage,
  setPrimaryImage,
};
