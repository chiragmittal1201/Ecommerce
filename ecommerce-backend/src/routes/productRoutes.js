const express = require('express');
const auth = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');
const { createProductValidation, updateProductValidation } = require('../validators/productValidators');
const {
  createProduct,
  listProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const router = express.Router();

router.post('/', auth, authorizeRoles('admin'), createProductValidation, validateRequest, createProduct);
router.get('/', listProducts);
router.get('/:id', getProductById);
router.put('/:id', auth, authorizeRoles('admin'), updateProductValidation, validateRequest, updateProduct);
router.delete('/:id', auth, authorizeRoles('admin'), deleteProduct);

module.exports = router;
