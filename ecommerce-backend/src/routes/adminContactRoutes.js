const express = require('express');
const router = express.Router();
const contactMessageController = require('../controllers/contactMessageController');
const authorizeRoles = require('../middlewares/roleMiddleware');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, authorizeRoles('admin'), contactMessageController.getMessages);
router.get('/:id', auth, authorizeRoles('admin'), contactMessageController.getMessageById);
router.patch('/:id', auth, authorizeRoles('admin'), contactMessageController.updateMessage);
router.delete('/:id', auth, authorizeRoles('admin'), contactMessageController.deleteMessage);

module.exports = router;
