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
} = require('../validators/authValidators');
const User = require('../models/user.model');
const googleClient = require('../config/googleClient');
const transporter = require('../config/transporter');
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
      return res.status(400).json({ message: 'User Already Exists' });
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

    const verifyLink = `${process.env.BASE_URL || 'http://localhost:8000'}/api/auth/verify-email/${verifyToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify Your Email',
      html: `
        <h2>Email Verification</h2>
        <p>Click below to verify email</p>
        <a href="${verifyLink}">${verifyLink}</a>
      `,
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
    return next(new AppError(500, 'Internal server error'));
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

    const resetLink = `${process.env.BASE_URL || 'http://localhost:8000'}/api/auth/reset-password/${resetToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Reset Password',
      html: `
        <h2>Password Reset</h2>
        <p>Use your app to submit a POST request to:</p>
        <p><code>${resetLink}</code></p>
        <p>Token expires in 1 hour.</p>
      `,
    });

    return res.json({ success: true, message: 'Reset link sent' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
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

module.exports = router;
