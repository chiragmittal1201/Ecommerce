const Category = require('../models/category.model');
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

const createCategory = async (req, res, next) => {
  try {
    const { name, description, metaTitle, metaDescription } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const normalizedName = name.trim();
    const existingCategory = await Category.findOne({ name: normalizedName }).collation({ locale: 'en', strength: 2 });

    if (existingCategory) {
      return res.status(400).json({ message: 'Category name already exists' });
    }

    const category = await Category.create({
      name: normalizedName,
      slug: slugify(normalizedName),
      description,
      metaTitle,
      metaDescription,
      isActive: true,
    });

    return res.status(201).json({ success: true, category });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    return res.json({ success: true, categories });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, isActive: true });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    return res.json({ success: true, category });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, description, metaTitle, metaDescription } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category || !category.isActive) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (name && name.trim() && name.trim() !== category.name) {
      const normalizedName = name.trim();
      const duplicate = await Category.findOne({
        name: normalizedName,
        _id: { $ne: category._id },
      }).collation({ locale: 'en', strength: 2 });

      if (duplicate) {
        return res.status(400).json({ message: 'Category name already exists' });
      }

      category.name = normalizedName;
      category.slug = slugify(normalizedName);
    }

    if (description !== undefined) category.description = description;
    if (metaTitle !== undefined) category.metaTitle = metaTitle;
    if (metaDescription !== undefined) category.metaDescription = metaDescription;

    await category.save();
    return res.json({ success: true, category });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category || !category.isActive) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const activeSubcategory = await require('../models/subcategory.model').findOne({
      category: category._id,
      isActive: true,
    });
    if (activeSubcategory) {
      return res.status(400).json({ message: 'Cannot deactivate category with active subcategories' });
    }

    category.isActive = false;
    await category.save();
    return res.json({ success: true, message: 'Category deactivated successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
