const mongoose = require('mongoose');

const { Schema, model } = mongoose;

const SubcategorySchema = new Schema(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

SubcategorySchema.index({ category: 1, slug: 1 }, { unique: true });
SubcategorySchema.index({ category: 1, name: 1 }, { unique: true });

module.exports = model('Subcategory', SubcategorySchema);
