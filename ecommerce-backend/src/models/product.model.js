const mongoose = require('mongoose');

const { Schema, model } = mongoose;

const ProductImageSchema = new Schema(
  {
    path: {
      type: String,
      required: true,
      trim: true,
    },
    altText: {
      type: String,
      trim: true,
      maxlength: 150,
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  }
);

const SkuSchema = new Schema(
  {
    sku: { type: String, trim: true, uppercase: true },
    stock: { type: Number, min: 0, default: 0 },
    price: { type: Number, min: 0, required: true },
    compareAtPrice: { type: Number, min: 0 },
    costPrice: { type: Number, min: 0 },
    primaryValue: { type: String, trim: true },
    subValue: { type: String, trim: true },
    images: [ProductImageSchema],
  }
);

const ProductSchema = new Schema(
  {
    sku: {
      type: String,
      required: function() { return !this.hasVariants; },
      trim: true,
      uppercase: true,
      maxlength: 100,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 220,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    subcategory: {
      type: Schema.Types.ObjectId,
      ref: 'Subcategory',
      required: true,
      index: true,
    },
    brand: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    price: {
      type: Number,
      required: function() { return !this.hasVariants; },
      min: 0,
    },
    compareAtPrice: {
      type: Number,
      min: 0,
    },
    costPrice: {
      type: Number,
      min: 0,
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'USD',
      maxlength: 5,
    },
    stock: {
      type: Number,
      required: function() { return !this.hasVariants; },
      default: function() { return this.hasVariants ? undefined : 0; },
      min: 0,
    },
    reorderLevel: {
      type: Number,
      default: 0,
      min: 0,
    },
    inventoryStatus: {
      type: String,
      enum: ['in-stock', 'low-stock', 'out-of-stock', 'discontinued'],
      default: 'in-stock',
    },
    weight: {
      type: Number,
      min: 0,
    },
    dimensions: {
      length: { type: Number, min: 0 },
      width: { type: Number, min: 0 },
      height: { type: Number, min: 0 },
    },
    images: {
      type: [ProductImageSchema],
      validate: {
        validator: function (images) {
          return !images || images.length <= 20;
        },
        message: 'A product can have up to 20 images.',
      },
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 50,
      },
    ],
    attributes: {
      type: [
        {
          attribute: {
            type: Schema.Types.ObjectId,
            ref: 'Attribute',
            required: true,
          },
          value: {
            type: String,
            trim: true,
          },
        },
      ],
      validate: {
        validator: function (attrs) {
          if (!attrs) return true;
          if (attrs.length > 10) return false;
          // Check for duplicates
          const seen = new Set();
          for (const attr of attrs) {
            if (!attr.attribute) continue;
            const attrId = attr.attribute.toString();
            if (seen.has(attrId)) return false;
            seen.add(attrId);
          }
          return true;
        },
        message: 'A product can have a maximum of 10 unique attributes.',
      },
    },
    hasVariants: {
      type: Boolean,
      default: false,
    },
    variantConfig: {
      primaryAttribute: { type: Schema.Types.ObjectId, ref: 'Attribute' },
      subAttribute: { type: Schema.Types.ObjectId, ref: 'Attribute' },
    },
    variants: [
      {
        primaryValue: { type: String, required: true },
        images: [ProductImageSchema],
        subVariants: [
          {
            subValue: { type: String, required: true },
            sku: { type: String, trim: true, uppercase: true },
            price: { type: Number, min: 0 },
            stock: { type: Number, min: 0 },
          },
        ],
        sku: { type: String, trim: true, uppercase: true },
        price: { type: Number, min: 0 },
        stock: { type: Number, min: 0 },
      },
    ],
    skus: [SkuSchema],
    isPublished: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    salesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ sku: 1 }, { unique: true, sparse: true });
ProductSchema.index({ slug: 1 }, { unique: true });
ProductSchema.index({ category: 1, subcategory: 1 });
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = model('Product', ProductSchema);
