const express = require('express');
const auth = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');
const { createCategoryValidation, updateCategoryValidation } = require('../validators/categoryValidators');
const {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

const router = express.Router();

router.post('/', auth, authorizeRoles('admin'), createCategoryValidation, validateRequest, createCategory);
router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.put('/:id', auth, authorizeRoles('admin'), updateCategoryValidation, validateRequest, updateCategory);
router.delete('/:id', auth, authorizeRoles('admin'), deleteCategory);

module.exports = router;
