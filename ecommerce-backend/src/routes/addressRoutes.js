const express = require('express');
const auth = require('../middlewares/authMiddleware');
const { validateRequest } = require('../middlewares/validationMiddleware');
const { addressValidation } = require('../validators/addressValidators');
const {
  createAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress
} = require('../controllers/addressController');

const router = express.Router();

router.post('/', auth, addressValidation, validateRequest, createAddress);
router.get('/', auth, getAddresses);
router.get('/:id', auth, getAddressById);
router.put('/:id', auth, addressValidation, validateRequest, updateAddress);
router.delete('/:id', auth, deleteAddress);

module.exports = router;
