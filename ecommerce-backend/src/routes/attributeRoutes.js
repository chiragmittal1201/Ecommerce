const express = require('express');
const router = express.Router();
const { getAttributes, createAttribute } = require('../controllers/attributeController');
const auth = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');

router.route('/')
  .get(getAttributes)
  .post(auth, authorizeRoles('admin'), createAttribute);

module.exports = router;
