const mongoose = require('mongoose');
const Address = require('../models/address.model');
const AppError = require('../utils/AppError');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const handleDefaultAddress = async (userId, addressId) => {
  await Address.updateMany(
    { user: userId, _id: { $ne: addressId } },
    { $set: { isDefault: false } }
  );
};

const createAddress = async (req, res, next) => {
  try {
    const userId = req.user._id;
    
    // Check if user already has addresses
    const existingAddressesCount = await Address.countDocuments({ user: userId });
    
    // Force default if it's their first address
    let isDefault = req.body.isDefault || false;
    if (existingAddressesCount === 0) {
      isDefault = true;
    }

    const address = await Address.create({
      ...req.body,
      user: userId,
      isDefault
    });

    if (isDefault) {
      await handleDefaultAddress(userId, address._id);
    }

    return res.status(201).json({ success: true, message: 'Address created successfully', address });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
    return res.json({ success: true, addresses });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const getAddressById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid address ID' });
    }

    const address = await Address.findOne({ _id: id, user: req.user._id });
    
    if (!address) {
      return res.status(404).json({ message: 'Address not found' });
    }

    return res.json({ success: true, address });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid address ID' });
    }

    const address = await Address.findOne({ _id: id, user: req.user._id });
    
    if (!address) {
      return res.status(404).json({ message: 'Address not found' });
    }

    const updatedAddress = await Address.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (req.body.isDefault) {
      await handleDefaultAddress(req.user._id, updatedAddress._id);
    }

    return res.json({ success: true, message: 'Address updated successfully', address: updatedAddress });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid address ID' });
    }

    const address = await Address.findOneAndDelete({ _id: id, user: req.user._id });
    
    if (!address) {
      return res.status(404).json({ message: 'Address not found' });
    }

    // If we deleted the default address, make the most recently added address the new default
    if (address.isDefault) {
      const latestAddress = await Address.findOne({ user: req.user._id }).sort({ createdAt: -1 });
      if (latestAddress) {
        latestAddress.isDefault = true;
        await latestAddress.save();
      }
    }

    return res.json({ success: true, message: 'Address deleted successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  createAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress
};
