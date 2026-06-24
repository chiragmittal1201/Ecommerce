const express = require('express');
const auth = require('../middlewares/authMiddleware');
const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');

const router = express.Router();

router.post('/:productId', auth, addToWishlist);
router.get('/', auth, getWishlist);
router.delete('/:productId', auth, removeFromWishlist);

module.exports = router;
