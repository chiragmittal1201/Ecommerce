const express = require('express');
const multer = require('multer');
const auth = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');
const {
  uploadProductImage,
  deleteProductImage,
  setPrimaryImage,
} = require('../controllers/productImageController');

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Unsupported file type'), false);
    }
    cb(null, true);
  },
});

const uploadMiddleware = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.message === 'Unsupported file type') {
        return res.status(400).json({ message: 'Unsupported file type' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File size exceeds 5MB' });
      }
      return res.status(400).json({ message: 'File upload failed' });
    }
    next();
  });
};

router.post('/:id/images', auth, authorizeRoles('admin'), uploadMiddleware, uploadProductImage);
router.patch('/:id/images/:imageId/primary', auth, authorizeRoles('admin'), setPrimaryImage);
router.delete('/:id/images/:imageId', auth, authorizeRoles('admin'), deleteProductImage);

module.exports = router;
