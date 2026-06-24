const express = require('express');
const auth = require('../middlewares/authMiddleware');
const {
  getCart,
  addToCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
} = require('../controllers/cartController');

const router = express.Router();

router.post('/add', auth, addToCart);
router.get('/', auth, getCart);
router.put('/item/:itemId', auth, updateCartItem);
router.delete('/item/:itemId', auth, deleteCartItem);
router.delete('/clear', auth, clearCart);

module.exports = router;
