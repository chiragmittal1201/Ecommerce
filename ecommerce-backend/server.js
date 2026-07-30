require('dotenv').config();

if (!process.env.FRONTEND_URL) {
  throw new Error("FRONTEND_URL environment variable is required.");
}

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const authRoutes = require('./src/routes/authRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const subcategoryRoutes = require('./src/routes/subcategoryRoutes');
const productRoutes = require('./src/routes/productRoutes');
const productImageRoutes = require('./src/routes/productImageRoutes');
const cartRoutes = require('./src/routes/cartRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const wishlistRoutes = require('./src/routes/wishlistRoutes');
const reviewRoutes = require('./src/routes/reviewRoutes');
const addressRoutes = require('./src/routes/addressRoutes');
const paymentRoutes = require('./src/routes/paymentRoutes');
const adminDeliveryRoutes = require('./src/routes/adminDeliveryRoutes');
const deliveryRoutes = require('./src/routes/deliveryRoutes');
const contactRoutes = require('./src/routes/contactRoutes');
const adminContactRoutes = require('./src/routes/adminContactRoutes');
const attributeRoutes = require('./src/routes/attributeRoutes');
const { errorHandler } = require('./src/middlewares/errorHandler');
const bannerRoutes = require("./src/routes/bannerRoutes");

const app = express();
const PORT = process.env.PORT || 8000;

const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(generalApiLimiter);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/admin/contact-messages', adminContactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subcategoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin/products', productImageRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin/delivery', adminDeliveryRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/attributes', attributeRoutes);
app.use("/api/banners", bannerRoutes);

app.get('/api/ping', (req, res) => res.send('pong'));

app.use(errorHandler);

const { runAttributeMigration } = require('./src/utils/migrations');

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce-backend';

mongoose
  .connect(mongoUri)
  .then(async () => {
    console.log('MongoDB Connected');
    await runAttributeMigration();
  })
  .catch((err) => {
    console.error('MongoDB Connection Error:', err);
  });

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

