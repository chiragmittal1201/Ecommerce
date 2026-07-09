const mongoose = require('mongoose');
const Subcategory = require('../models/subcategory.model');
const Category = require('../models/category.model');
const Product = require('../models/product.model');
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


const createSubcategory = async (req, res, next) => {
  try {
    const { category: categoryId, name, description, sortOrder } = req.body;

    if (!categoryId || !isValidObjectId(categoryId)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Subcategory name is required' });
    }

    const category = await Category.findOne({ _id: categoryId, isActive: true });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const normalizedName = name.trim();
    const normalizedSlug = slugify(normalizedName);

    const existingName = await Subcategory.findOne({
      category: categoryId,
      name: normalizedName,
      isActive: true,
    }).collation({ locale: 'en', strength: 2 });

    if (existingName) {
      return res.status(400).json({ message: 'Subcategory name already exists in this category' });
    }

    const existingSlug = await Subcategory.findOne({
      category: categoryId,
      slug: normalizedSlug,
      isActive: true,
    });

    if (existingSlug) {
      return res.status(400).json({ message: 'Subcategory slug already exists in this category' });
    }

    const subcategory = await Subcategory.create({
      category: categoryId,
      name: normalizedName,
      slug: normalizedSlug,
      description,
      sortOrder,
      isActive: true,
    });

    return res.status(201).json({ success: true, subcategory });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getSubcategories = async (req, res, next) => {
  try {
    const subcategories = await Subcategory.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
    return res.json({ success: true, subcategories });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getSubcategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid subcategory ID' });
    }

    const subcategory = await Subcategory.findOne({ _id: id, isActive: true });
    if (!subcategory) {
      return res.status(404).json({ message: 'Subcategory not found' });
    }

    return res.json({ success: true, subcategory });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getSubcategoriesByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    if (!isValidObjectId(categoryId)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }

    const category = await Category.findOne({ _id: categoryId, isActive: true });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const subcategories = await Subcategory.find({ category: categoryId, isActive: true }).sort({ sortOrder: 1, name: 1 });
    return res.json({ success: true, subcategories });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const updateSubcategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { category: categoryId, name, description, sortOrder } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid subcategory ID' });
    }

    const subcategory = await Subcategory.findById(id);
    if (!subcategory || !subcategory.isActive) {
      return res.status(404).json({ message: 'Subcategory not found' });
    }

    let targetCategoryId = subcategory.category.toString();
    if (categoryId !== undefined) {
      if (!isValidObjectId(categoryId)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }

      const category = await Category.findOne({ _id: categoryId, isActive: true });
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }

      if (categoryId.toString() !== subcategory.category.toString()) {
        const existingProduct = await Product.findOne({ subcategory: subcategory._id, isPublished: true, isDeleted: false });
        if (existingProduct) {
          return res.status(400).json({ message: 'Cannot move subcategory with active products to a different category' });
        }
      }

      targetCategoryId = categoryId;
      subcategory.category = categoryId;
    }

    if (name !== undefined) {
      if (!name || !name.trim()) {
        return res.status(400).json({ message: 'Subcategory name is required' });
      }

      const normalizedName = name.trim();
      const normalizedSlug = slugify(normalizedName);

      const duplicateName = await Subcategory.findOne({
        category: targetCategoryId,
        name: normalizedName,
        _id: { $ne: subcategory._id },
        isActive: true,
      }).collation({ locale: 'en', strength: 2 });

      if (duplicateName) {
        return res.status(400).json({ message: 'Subcategory name already exists in this category' });
      }

      const duplicateSlug = await Subcategory.findOne({
        category: targetCategoryId,
        slug: normalizedSlug,
        _id: { $ne: subcategory._id },
        isActive: true,
      });

      if (duplicateSlug) {
        return res.status(400).json({ message: 'Subcategory slug already exists in this category' });
      }

      subcategory.name = normalizedName;
      subcategory.slug = normalizedSlug;
    }

    if (description !== undefined) subcategory.description = description;
    if (sortOrder !== undefined) subcategory.sortOrder = sortOrder;

    await subcategory.save();
    return res.json({ success: true, subcategory });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const deleteSubcategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid subcategory ID' });
    }

    const subcategory = await Subcategory.findById(id);
    if (!subcategory || !subcategory.isActive) {
      return res.status(404).json({ message: 'Subcategory not found' });
    }

    const activeProduct = await Product.findOne({ subcategory: subcategory._id, isPublished: true, isDeleted: false });
    if (activeProduct) {
      return res.status(400).json({ message: 'Cannot deactivate subcategory with active products' });
    }

    subcategory.isActive = false;
    await subcategory.save();
    return res.json({ success: true, message: 'Subcategory deactivated successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  createSubcategory,
  getSubcategories,
  getSubcategoryById,
  getSubcategoriesByCategory,
  updateSubcategory,
  deleteSubcategory,
};
