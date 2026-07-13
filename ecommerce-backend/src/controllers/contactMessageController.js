const ContactMessage = require('../models/contactMessage.model');
const AppError = require('../utils/AppError');

exports.submitMessage = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    const contactMessage = new ContactMessage({
      name,
      email,
      phone,
      subject,
      message,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      user: req.user ? req.user._id : undefined
    });

    await contactMessage.save();

    res.status(201).json({
      success: true,
      message: 'Message sent successfully. We will get back to you soon.',
      data: contactMessage
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return next(new AppError(400, messages.join(', ')));
    }
    next(new AppError(500, 'Error submitting contact message'));
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { isDeleted: false };

    // Search
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { subject: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Status filter
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }

    const messages = await ContactMessage.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await ContactMessage.countDocuments(query);

    res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(new AppError(500, 'Error retrieving contact messages'));
  }
};

exports.getMessageById = async (req, res, next) => {
  try {
    const message = await ContactMessage.findOne({ _id: req.params.id, isDeleted: false }).lean();
    
    if (!message) {
      return next(new AppError(404, 'Message not found'));
    }

    // Mark as Read if it's currently Unread
    if (message.status === 'Unread') {
      await ContactMessage.findByIdAndUpdate(req.params.id, { status: 'Read' });
      message.status = 'Read';
    }

    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    next(new AppError(500, 'Error retrieving contact message'));
  }
};

exports.updateMessage = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    
    const message = await ContactMessage.findOne({ _id: req.params.id, isDeleted: false });
    if (!message) {
      return next(new AppError(404, 'Message not found'));
    }

    if (status) {
      if (status === 'Replied' && message.status !== 'Replied') {
        message.repliedAt = new Date();
        message.repliedBy = req.user ? req.user._id : undefined;
      }
      message.status = status;
    }
    
    if (notes !== undefined) {
      message.notes = notes;
    }

    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message updated successfully',
      data: message
    });
  } catch (error) {
    next(new AppError(500, 'Error updating contact message'));
  }
};

exports.deleteMessage = async (req, res, next) => {
  try {
    const message = await ContactMessage.findOne({ _id: req.params.id, isDeleted: false });
    if (!message) {
      return next(new AppError(404, 'Message not found'));
    }

    message.isDeleted = true;
    message.deletedAt = new Date();
    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    next(new AppError(500, 'Error deleting contact message'));
  }
};
