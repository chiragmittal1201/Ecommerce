const express = require('express');
const auth = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');
const {
  createSubcategoryValidation,
  updateSubcategoryValidation,
} = require('../validators/subcategoryValidators');
const {
  createSubcategory,
  getSubcategories,
  getSubcategoryById,
  getSubcategoriesByCategory,
  updateSubcategory,
  deleteSubcategory,
} = require('../controllers/subcategoryController');

const router = express.Router();

router.post('/', auth, authorizeRoles('admin'), createSubcategoryValidation, validateRequest, createSubcategory);
router.get('/', getSubcategories);
router.get('/:id', getSubcategoryById);
router.get('/category/:categoryId', getSubcategoriesByCategory);
router.put('/:id', auth, authorizeRoles('admin'), updateSubcategoryValidation, validateRequest, updateSubcategory);
router.delete('/:id', auth, authorizeRoles('admin'), deleteSubcategory);

module.exports = router;
