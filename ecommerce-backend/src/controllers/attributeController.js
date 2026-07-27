const Attribute = require('../models/attribute.model');
const AppError = require('../utils/AppError');

// @desc    Get all attributes
// @route   GET /api/attributes
// @access  Public / Private (Admin)
const getAttributes = async (req, res, next) => {
  try {
    const filter = {};
    const attributes = await Attribute.find(filter).sort({ name: 1 });
    res.json({
      success: true,
      count: attributes.length,
      attributes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create an attribute
// @route   POST /api/attributes
// @access  Private/Admin
const createAttribute = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
      return next(new AppError(400, 'Attribute name is required'));
    }

    // Check for existing attribute (case-insensitive)
    const existing = await Attribute.findOne({ name: { $regex: new RegExp('^' + name.trim() + '$', 'i') } });
    if (existing) {
      return next(new AppError(400, 'Attribute with this name already exists'));
    }

    const payload = { name: name.trim() };

    const attribute = await Attribute.create(payload);

    res.status(201).json({
      success: true,
      attribute,
    });
  } catch (error) {
    // Handle Mongoose duplicate key error (11000)
    if (error.code === 11000) {
      return next(new AppError(400, 'Attribute with this name already exists'));
    }
    next(error);
  }
};

module.exports = {
  getAttributes,
  createAttribute,
};
