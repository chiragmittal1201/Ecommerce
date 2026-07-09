const express = require('express');
const auth = require('../middlewares/authMiddleware');
const {
  getPaymentConfig,
  createSession,
  verifyPayment,
  handleWebhook
} = require('../controllers/paymentController');

const router = express.Router();

router.get('/config', getPaymentConfig);
router.post('/create-session', auth, createSession);
router.post('/verify', auth, verifyPayment);
// Webhooks don't use auth middleware as they are authenticated via signature
router.post('/webhook/:provider', handleWebhook);

module.exports = router;
