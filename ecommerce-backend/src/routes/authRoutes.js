const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const AppError = require('../utils/AppError');
const { validateRequest } = require('../middlewares/validationMiddleware');
const {
  loginValidation,
  signupValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
} = require('../validators/authValidators');
const User = require('../models/user.model');
const googleClient = require('../config/googleClient');
const transporter = require('../config/transporter');
const { getVerificationEmailTemplate, getResetPasswordEmailTemplate } = require('../utils/emailTemplates');
const auth = require('../middlewares/authMiddleware');
const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth requests. Please try again later.' },
});

router.post('/login', authLimiter, loginValidation, validateRequest, async (req, res, next) => {
  try {
    const { emailOrPhone, password } = req.body;

    if (!emailOrPhone || !password) {
      return res.status(400).json({ message: 'Email/Phone and Password are required' });
    }

    const user = await User.findOne({
      $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid Credentials' });
    }

    if (user.authProvider === 'google' && !user.password) {
      return res.status(401).json({ message: 'Please login using Google' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid Credentials' });
    }

    if (!user.isVerified) {
      return res.status(401).json({ message: 'Please verify email first' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    return res.json({ success: true, message: 'Login Successful', token, role: user.role });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

router.post('/google-login', async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub, email, name } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        googleId: sub,
        authProvider: 'google',
        isVerified: true,
        verifiedAt: new Date(),
      });
    }

    if (user.authProvider === 'local' && !user.googleId) {
      user.googleId = sub;
      await user.save();
    }

    const jwtToken = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    return res.json({ success: true, message: 'Google Login Successful', token: jwtToken, role: user.role });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

router.post('/signup', authLimiter, signupValidation, validateRequest, async (req, res, next) => {
  try {
    const { name, email, phone, address, state, city, password } = req.body;

    const requiredFields = { name, email, phone, password };
    for (const field in requiredFields) {
      if (!requiredFields[field]) {
        return res.status(400).json({ message: `${field} is required` });
      }
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      // If the account exists but is unverified, resend the verification email
      // and return a dedicated response so the frontend can guide the user.
      if (!existingUser.isVerified) {
        const newVerifyToken = crypto.randomBytes(32).toString('hex');
        existingUser.verifyEmailToken = newVerifyToken;
        existingUser.verifyEmailExpires = Date.now() + 3600000;
        await existingUser.save();

        const verifyLink = `${process.env.FRONTEND_URL}/verify-email/${newVerifyToken}`;
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: existingUser.email,
          subject: 'Verify Your Email Address',
          html: getVerificationEmailTemplate(existingUser.name, verifyLink),
        });

        return res.status(200).json({
          success: true,
          emailResent: true,
          message: "An account with this email already exists but hasn't been verified yet. We've sent you a new verification email.",
        });
      }

      // Account exists and is verified — normal conflict
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verifyToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      name,
      email,
      phone,
      address,
      state,
      city,
      password: hashedPassword,
      verifyEmailToken: verifyToken,
      verifyEmailExpires: Date.now() + 3600000,
    });

    const verifyLink = `${process.env.FRONTEND_URL}/verify-email/${verifyToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify Your Email Address',
      html: getVerificationEmailTemplate(name, verifyLink),
    });

    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.verifyEmailToken;
    delete userResponse.verifyEmailExpires;
    delete userResponse.resetPasswordToken;
    delete userResponse.resetPasswordExpires;

    return res.status(201).json({
      success: true,
      message: 'Signup Successful. Verification email sent.',
      user: userResponse,
    });
  } catch (error) {
    console.error('SIGNUP ERROR:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message, stack: error.stack });
  }
});

router.get('/verify-email/:token', async (req, res, next) => {
  try {
    const user = await User.findOne({
      verifyEmailToken: req.params.token,
      verifyEmailExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or Expired Token' });
    }

    user.isVerified = true;
    user.verifiedAt = new Date();
    user.verifyEmailToken = undefined;
    user.verifyEmailExpires = undefined;
    await user.save();

    return res.json({ success: true, message: 'Email Verified Successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

router.get('/profile', auth, async (req, res) => {
  return res.json({ success: true, user: req.user });
});

router.put('/update_profile', auth, async (req, res, next) => {
  try {
    const { name, phone, address, state, city } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, address, state, city },
      { returnDocument: 'after' }
    ).select('-password');

    return res.json({ success: true, message: 'Profile Updated', updatedUser });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

router.post('/forgot-password', authLimiter, forgotPasswordValidation, validateRequest, async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Reset Your Password',
      html: getResetPasswordEmailTemplate(user.name, resetLink),
    });

    return res.json({ success: true, message: 'Reset link sent' });
  } catch (error) {
    console.error('FORGOT PASSWORD ERROR:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message, stack: error.stack });
  }
});

router.post('/reset-password/:token', resetPasswordValidation, validateRequest, async (req, res, next) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ message: 'New password required' });
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

router.patch('/change-password', auth, changePasswordValidation, validateRequest, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.authProvider !== 'local') {
      return res.status(400).json({ message: 'Password change is only available for local accounts' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

const multer = require('multer');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '../../uploads/avatars');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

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
  upload.single('avatar')(req, res, (err) => {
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

router.patch('/avatar', auth, uploadMiddleware, async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const timestamp = Date.now();
    const sanitized = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '-');
    const targetName = `${timestamp}-${path.parse(sanitized).name}.webp`;
    const targetPath = path.join(UPLOAD_DIR, targetName);

    await sharp(req.file.buffer)
      .resize(256, 256, { fit: 'cover' })
      .webp({ quality: 80 })
      .toFile(targetPath);

    const oldAvatarPath = user.avatar;
    user.avatar = `/uploads/avatars/${targetName}`;
    await user.save();

    // Delete old avatar if it exists and is local
    if (oldAvatarPath && oldAvatarPath.startsWith('/uploads/avatars/')) {
      const oldFilePath = path.join(__dirname, '../../', oldAvatarPath.replace(/^\//, ''));
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    const updatedUser = user.toObject();
    delete updatedUser.password;

    return res.json({ success: true, message: 'Avatar updated successfully', user: updatedUser });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
});

module.exports = router;
