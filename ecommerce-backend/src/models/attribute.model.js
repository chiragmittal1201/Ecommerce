const mongoose = require('mongoose');

const AttributeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
      maxlength: 100,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Attribute', AttributeSchema);
