const mongoose = require('mongoose');
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const Subcategory = require('../models/subcategory.model');
const AppError = require('../utils/AppError');

const slugify = (value) => {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);



const listProducts = async (req, res, next) => {
  try {
    const {
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      search,
      featured,
      inventoryStatus,
      page = 1,
      limit = 10,
      sort,
    } = req.query;

    const query = { isPublished: true, isDeleted: false };

    if (category) {
      if (!isValidObjectId(category)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }
      query.category = category;
    }

    if (subcategory) {
      if (!isValidObjectId(subcategory)) {
        return res.status(400).json({ message: 'Invalid subcategory ID' });
      }
      query.subcategory = subcategory;
    }

    if (brand) {
      query.brand = brand;
    }

    if (minPrice) {
      query.price = { ...query.price, $gte: Number(minPrice) };
    }

    if (maxPrice) {
      query.price = { ...query.price, $lte: Number(maxPrice) };
    }

    if (inventoryStatus) {
      query.inventoryStatus = inventoryStatus;
    }

    if (featured !== undefined) {
      query.isFeatured = featured === 'true' || featured === true;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 },
    };

    const sortOrder = sortOptions[sort] || { createdAt: -1 };
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.max(1, Math.min(parseInt(limit, 10) || 10, 100));
    const skip = (pageNumber - 1) * pageSize;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOrder)
      .skip(skip)
      .limit(pageSize)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('attributes.attribute', 'name')
      .populate('variantConfig.primaryAttribute', 'name')
      .populate('variantConfig.subAttribute', 'name');

    return res.json({
      success: true,
      products,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        total,
        pages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findOne({ _id: id, isPublished: true, isDeleted: false })
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('attributes.attribute', 'name')
      .populate('variantConfig.primaryAttribute', 'name')
      .populate('variantConfig.subAttribute', 'name');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ success: true, product });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};



module.exports = {
  listProducts,
  getProductById,
};
