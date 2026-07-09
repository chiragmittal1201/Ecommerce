const express = require('express');
const {
  listProducts,
  getProductById,
} = require('../controllers/productController');

const router = express.Router();

router.get('/', listProducts);
router.get('/:id', getProductById);

module.exports = router;
