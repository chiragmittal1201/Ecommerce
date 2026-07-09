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

const adminGetProducts = async (req, res, next) => {
  try {
    const {
      category,
      subcategory,
      inventoryStatus,
      search,
      includeDeleted = false,
      published,
      page = 1,
      limit = 20,
      sort,
    } = req.query;

    const query = {};

    if (includeDeleted !== 'true') {
      query.isDeleted = { $ne: true };
    }

    if (published !== undefined) {
      query.isPublished = published === 'true';
    }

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

    if (inventoryStatus) {
      query.inventoryStatus = inventoryStatus;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { slug: searchRegex },
        { sku: searchRegex },
      ];
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      stock_asc: { stock: 1 },
      stock_desc: { stock: -1 },
    };

    const sortOrder = sortOptions[sort] || { createdAt: -1 };
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.max(1, Math.min(parseInt(limit, 10) || 20, 100));
    const skip = (pageNumber - 1) * pageSize;

    const totalItems = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOrder)
      .skip(skip)
      .limit(pageSize)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug');

    const totalPages = Math.ceil(totalItems / pageSize);

    return res.json({
      success: true,
      products,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        totalItems,
        totalPages,
        hasNext: pageNumber < totalPages,
        hasPrevious: pageNumber > 1,
      },
    });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const adminGetProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ success: true, product });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const adminCreateProduct = async (req, res, next) => {
  try {
    const {
      sku,
      name,
      description,
      shortDescription,
      category: categoryId,
      subcategory: subcategoryId,
      brand,
      price,
      compareAtPrice,
      costPrice,
      currency,
      stock,
      reorderLevel,
      inventoryStatus,
      weight,
      dimensions,
      images,
      tags,
      attributes,
      isPublished,
      isFeatured,
    } = req.body;

    if (!sku || !sku.trim()) {
      return res.status(400).json({ message: 'SKU is required' });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }
    if (!price && price !== 0) {
      return res.status(400).json({ message: 'Price is required' });
    }
    if (!isValidObjectId(categoryId)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    if (!isValidObjectId(subcategoryId)) {
      return res.status(400).json({ message: 'Invalid subcategory ID' });
    }

    const category = await Category.findOne({ _id: categoryId, isActive: true });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const subcategory = await Subcategory.findOne({ _id: subcategoryId, isActive: true });
    if (!subcategory) {
      return res.status(404).json({ message: 'Subcategory not found' });
    }

    if (subcategory.category.toString() !== categoryId) {
      return res.status(400).json({ message: 'Subcategory does not belong to the specified category' });
    }

    const existingSku = await Product.findOne({ sku: sku.trim().toUpperCase(), isDeleted: false });
    if (existingSku) {
      return res.status(400).json({ message: 'SKU already exists' });
    }

    const normalizedName = name.trim();
    const slug = slugify(normalizedName);
    const existingSlug = await Product.findOne({ slug, isDeleted: false });
    if (existingSlug) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    const product = await Product.create({
      sku: sku.trim().toUpperCase(),
      name: normalizedName,
      slug,
      description: description.trim(),
      shortDescription,
      category: categoryId,
      subcategory: subcategoryId,
      brand,
      price,
      compareAtPrice,
      costPrice,
      currency,
      stock,
      reorderLevel,
      inventoryStatus,
      weight,
      dimensions,
      images,
      tags,
      attributes,
      isPublished: !!isPublished,
      isFeatured: !!isFeatured,
      isDeleted: false,
    });

    return res.status(201).json({ success: true, product });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const adminUpdateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const {
      sku,
      name,
      description,
      shortDescription,
      category: categoryId,
      subcategory: subcategoryId,
      brand,
      price,
      compareAtPrice,
      costPrice,
      currency,
      stock,
      reorderLevel,
      inventoryStatus,
      weight,
      dimensions,
      images,
      tags,
      attributes,
      isPublished,
      isFeatured,
    } = req.body;

    if (sku !== undefined) {
      if (!sku || !sku.trim()) {
        return res.status(400).json({ message: 'SKU is required' });
      }
      const normalizedSku = sku.trim().toUpperCase();
      const existingSku = await Product.findOne({ sku: normalizedSku, _id: { $ne: id }, isDeleted: false });
      if (existingSku) {
        return res.status(400).json({ message: 'SKU already exists' });
      }
      product.sku = normalizedSku;
    }

    if (name !== undefined) {
      if (!name || !name.trim()) {
        return res.status(400).json({ message: 'Name is required' });
      }
      const normalizedName = name.trim();
      const slug = slugify(normalizedName);
      const existingSlug = await Product.findOne({ slug, _id: { $ne: id }, isDeleted: false });
      if (existingSlug) {
        return res.status(400).json({ message: 'Slug already exists' });
      }
      product.name = normalizedName;
      product.slug = slug;
    }

    if (description !== undefined) {
      if (!description || !description.trim()) {
        return res.status(400).json({ message: 'Description is required' });
      }
      product.description = description.trim();
    }

    let categoryChanged = false;
    let requestedCategoryId = categoryId;

    if (categoryId !== undefined) {
      if (!isValidObjectId(categoryId)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }
      const category = await Category.findOne({ _id: categoryId, isActive: true });
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      product.category = categoryId;
      categoryChanged = true;
    }

    if (subcategoryId !== undefined) {
      if (!isValidObjectId(subcategoryId)) {
        return res.status(400).json({ message: 'Invalid subcategory ID' });
      }
      const subcategory = await Subcategory.findOne({ _id: subcategoryId, isActive: true });
      if (!subcategory) {
        return res.status(404).json({ message: 'Subcategory not found' });
      }
      const parentCategoryId = categoryId !== undefined ? categoryId : product.category.toString();
      if (subcategory.category.toString() !== parentCategoryId) {
        return res.status(400).json({ message: 'Subcategory does not belong to the specified category' });
      }
      product.subcategory = subcategoryId;
    }

    if (categoryChanged && subcategoryId === undefined) {
      const currentSubcategory = await Subcategory.findOne({ _id: product.subcategory, isActive: true });
      if (!currentSubcategory) {
        return res.status(400).json({ message: 'Current subcategory is not active or does not exist' });
      }
      if (currentSubcategory.category.toString() !== requestedCategoryId) {
        return res.status(400).json({ message: 'Cannot change category without updating the subcategory to one that belongs to the new category' });
      }
    }

    if (shortDescription !== undefined) product.shortDescription = shortDescription;
    if (brand !== undefined) product.brand = brand;
    if (price !== undefined) product.price = price;
    if (compareAtPrice !== undefined) product.compareAtPrice = compareAtPrice;
    if (costPrice !== undefined) product.costPrice = costPrice;
    if (currency !== undefined) product.currency = currency;
    if (stock !== undefined) product.stock = stock;
    if (reorderLevel !== undefined) product.reorderLevel = reorderLevel;
    if (inventoryStatus !== undefined) product.inventoryStatus = inventoryStatus;
    if (weight !== undefined) product.weight = weight;
    if (dimensions !== undefined) product.dimensions = dimensions;
    if (images !== undefined) product.images = images;
    if (tags !== undefined) product.tags = tags;
    if (attributes !== undefined) product.attributes = attributes;
    if (isPublished !== undefined) product.isPublished = !!isPublished;
    if (isFeatured !== undefined) product.isFeatured = !!isFeatured;

    await product.save();
    return res.json({ success: true, product });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const adminTogglePublish = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.isPublished = !product.isPublished;
    await product.save();

    return res.json({ 
      success: true, 
      message: product.isPublished ? 'Product published successfully' : 'Product unpublished successfully',
      isPublished: product.isPublished
    });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const adminDeleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.isDeleted = true;
    product.deletedAt = new Date();
    product.isPublished = false;
    await product.save();
    
    return res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  adminGetProducts,
  adminGetProductById,
  adminCreateProduct,
  adminUpdateProduct,
  adminTogglePublish,
  adminDeleteProduct,
};
