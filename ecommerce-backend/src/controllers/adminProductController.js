const mongoose = require('mongoose');
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const Subcategory = require('../models/subcategory.model');
const Attribute = require('../models/attribute.model');
const AppError = require('../utils/AppError');

const slugify = (value) => {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const validateAttributeTypes = async (attributes, hasVariants, variantConfig, variants) => {
  const specIds = [];
  if (attributes && Array.isArray(attributes)) {
    for (const attr of attributes) {
      if (!attr.attribute) continue;
      const id = attr.attribute.toString();
      if (specIds.includes(id)) {
        return `Duplicate specification detected. An attribute can only be used once as a specification.`;
      }
      specIds.push(id);
    }
  }

  if (hasVariants) {
    if (!variantConfig || !variantConfig.primaryAttribute) {
      return `Primary Variant Attribute is required when variants are enabled.`;
    }

    if (!variants || !Array.isArray(variants) || variants.length === 0) {
      return `At least one Primary Variant must be provided when variants are enabled.`;
    }

    const primaryId = variantConfig.primaryAttribute.toString();
    const subId = variantConfig.subAttribute ? variantConfig.subAttribute.toString() : null;

    if (subId && primaryId === subId) {
      return `Primary and Sub Variant Attributes cannot be the same.`;
    }

    if (specIds.includes(primaryId) || (subId && specIds.includes(subId))) {
      return `An attribute cannot be used as both a Specification and a Variant.`;
    }

    if (subId) {
      for (const variant of variants) {
        if (!variant.subVariants || !Array.isArray(variant.subVariants) || variant.subVariants.length === 0) {
          return `Each primary variant must have at least one sub variant when a Sub Variant Attribute is configured.`;
        }
      }
    }
  }
  return null;
};

const adminGetProducts = async (req, res, next) => {
  try {
    const {
      category,
      subcategory,
      inventoryStatus,
      search,
      includeDeleted = false,
      published,
      page = 1,
      limit = 20,
      sort,
    } = req.query;

    const query = {};

    if (includeDeleted !== 'true') {
      query.isDeleted = { $ne: true };
    }

    if (published !== undefined) {
      query.isPublished = published === 'true';
    }

    if (category) {
      if (!isValidObjectId(category)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }
      query.category = category;
    }

    if (subcategory) {
      if (!isValidObjectId(subcategory)) {
        return res.status(400).json({ message: 'Invalid subcategory ID' });
      }
      query.subcategory = subcategory;
    }

    if (inventoryStatus) {
      query.inventoryStatus = inventoryStatus;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { slug: searchRegex },
        { sku: searchRegex },
      ];
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      stock_asc: { stock: 1 },
      stock_desc: { stock: -1 },
    };

    const sortOrder = sortOptions[sort] || { createdAt: -1 };
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.max(1, Math.min(parseInt(limit, 10) || 20, 100));
    const skip = (pageNumber - 1) * pageSize;

    const totalItems = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOrder)
      .skip(skip)
      .limit(pageSize)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('attributes.attribute', 'name')
      .populate('variantConfig.primaryAttribute', 'name')
      .populate('variantConfig.subAttribute', 'name');

    const totalPages = Math.ceil(totalItems / pageSize);

    return res.json({
      success: true,
      products,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        totalItems,
        totalPages,
        hasNext: pageNumber < totalPages,
        hasPrevious: pageNumber > 1,
      },
    });
  } catch (error) {
    console.error("adminUpdateProduct error:");
    console.error(error);
    console.error(error.stack);

    return next(new AppError(500, 'Internal server error'));
  }
};

const adminGetProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('attributes.attribute', 'name')
      .populate('variantConfig.primaryAttribute', 'name')
      .populate('variantConfig.subAttribute', 'name');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Sync editable variant data from SKU source of truth
    if (product.hasVariants && product.variants?.length && product.skus?.length) {
      product.variants = product.variants.map((variant) => {
        if (product.variantConfig?.subAttribute && variant.subVariants?.length) {
          return {
            ...variant.toObject(),
            subVariants: variant.subVariants.map((sub) => {
              const sku = product.skus.find(
                s =>
                  s.primaryValue === variant.primaryValue &&
                  s.subValue === sub.subValue
              );

              if (!sku) return sub;

              return {
                ...sub.toObject(),
                stock: sku.stock,
                price: sku.price,
              };
            }),
          };
        }

        const sku = product.skus.find(
          s => s.primaryValue === variant.primaryValue
        );

        if (!sku) return variant;

        return {
          ...variant.toObject(),
          stock: sku.stock,
          price: sku.price,
        };
      });
    }

    return res.json({ success: true, product });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const adminCreateProduct = async (req, res, next) => {
  try {
    const {
      sku,
      name,
      description,
      shortDescription,
      category: categoryId,
      subcategory: subcategoryId,
      brand,
      price,
      compareAtPrice,
      costPrice,
      currency,
      stock,
      reorderLevel,
      inventoryStatus,
      weight,
      dimensions,
      images,
      tags,
      attributes,
      isPublished,
      isFeatured,
      hasVariants,
      variantConfig,
      variants,
    } = req.body;

    if (!hasVariants) {
      if (price === undefined || price === null || price === '') {
        return res.status(400).json({ message: 'Price is required' });
      }
    }
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }
    if (!isValidObjectId(categoryId)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    if (!isValidObjectId(subcategoryId)) {
      return res.status(400).json({ message: 'Invalid subcategory ID' });
    }

    const category = await Category.findOne({ _id: categoryId, isActive: true });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const subcategory = await Subcategory.findOne({ _id: subcategoryId, isActive: true });
    if (!subcategory) {
      return res.status(404).json({ message: 'Subcategory not found' });
    }

    if (subcategory.category.toString() !== categoryId) {
      return res.status(400).json({ message: 'Subcategory does not belong to the specified category' });
    }

    if (hasVariants && variantConfig) {
      if (!variantConfig.primaryAttribute) variantConfig.primaryAttribute = undefined;
      if (!variantConfig.subAttribute) variantConfig.subAttribute = undefined;
    }

    const attributeValidationError = await validateAttributeTypes(attributes, hasVariants, variantConfig, variants);
    if (attributeValidationError) {
      return res.status(400).json({ message: attributeValidationError });
    }

    // Sanitize attributes to remove empty rows from frontend
    const sanitizedAttributes = attributes ? attributes.filter(a => a.attribute && a.attribute.trim() !== '') : [];

    const normalizedName = name.trim();
    const slug = slugify(normalizedName);
    const existingSlug = await Product.findOne({ slug, isDeleted: false });
    if (existingSlug) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    let finalSkus = [];
    let aggregateStock = 0;

    if (hasVariants && variants && Array.isArray(variants)) {
      variants.forEach(variant => {
        const pVal = variant.primaryValue;
        if (variantConfig?.subAttribute && variant.subVariants && Array.isArray(variant.subVariants)) {
          variant.subVariants.forEach(sub => {
            const sVal = sub.subValue;
            const skuString = `${slug}-${slugify(pVal)}-${slugify(sVal)}`.toUpperCase();
            const skuStock = Number(sub.stock) || 0;
            finalSkus.push({
              sku: skuString,

              primaryValue: pVal,
              subValue: sVal,

              stock: skuStock,

              price:
                sub.price !== undefined && sub.price !== ''
                  ? Number(sub.price)
                  : Number(price),

              compareAtPrice:
                compareAtPrice !== undefined && compareAtPrice !== ''
                  ? Number(compareAtPrice)
                  : undefined,

              costPrice:
                costPrice !== undefined && costPrice !== ''
                  ? Number(costPrice)
                  : undefined,

              images: sub.images || variant.images || [],
            });
            aggregateStock += skuStock;
          });
        } else {
          const skuString = `${slug}-${slugify(pVal)}`.toUpperCase();
          const skuStock = Number(variant.stock) || 0;
          finalSkus.push({
            sku: skuString,

            primaryValue: pVal,

            stock: skuStock,

            price:
              variant.price !== undefined && variant.price !== ''
                ? Number(variant.price)
                : Number(price),

            compareAtPrice:
              compareAtPrice !== undefined && compareAtPrice !== ''
                ? Number(compareAtPrice)
                : undefined,

            costPrice:
              costPrice !== undefined && costPrice !== ''
                ? Number(costPrice)
                : undefined,

            images: variant.images || [],
          });
          aggregateStock += skuStock;
        }
      });
    } else {
      const skuString = `${slug}-DEFAULT`.toUpperCase();
      const skuStock = Number(stock) || 0;
      finalSkus.push({
        sku: skuString,

        stock: skuStock,

        price: Number(price),

        compareAtPrice:
          compareAtPrice !== undefined && compareAtPrice !== ''
            ? Number(compareAtPrice)
            : undefined,

        costPrice:
          costPrice !== undefined && costPrice !== ''
            ? Number(costPrice)
            : undefined,

        images: images || [],
      });
      aggregateStock = skuStock;
    }

    const product = await Product.create({
      sku: finalSkus.length > 0 ? finalSkus[0].sku : undefined,
      name: normalizedName,
      slug,
      description: description.trim(),
      shortDescription,
      category: categoryId,
      subcategory: subcategoryId,
      brand,
      price,
      compareAtPrice,
      costPrice,
      currency,
      stock: aggregateStock,
      reorderLevel,
      inventoryStatus,
      weight,
      dimensions,
      images,
      tags,
      attributes: sanitizedAttributes,
      hasVariants: !!hasVariants,
      variantConfig: hasVariants ? variantConfig : undefined,
      variants: hasVariants ? variants : [],
      skus: finalSkus,
      isPublished: !!isPublished,
      isFeatured: !!isFeatured,
      isDeleted: false,
    });

    return res.status(201).json({ success: true, product });
  } catch (error) {
    console.error('CREATE PRODUCT ERROR:', error);
    return next(new AppError(500, 'Internal server error'));
  }
};

const adminUpdateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const {
      sku,
      name,
      description,
      shortDescription,
      category: categoryId,
      subcategory: subcategoryId,
      brand,
      price,
      compareAtPrice,
      costPrice,
      currency,
      stock,
      reorderLevel,
      inventoryStatus,
      weight,
      dimensions,
      images,
      tags,
      attributes,
      isPublished,
      isFeatured,
      hasVariants,
      variantConfig,
      variants,
    } = req.body;

    if (hasVariants !== undefined) {
      product.hasVariants = !!hasVariants;
      if (hasVariants) {
        product.variantConfig = variantConfig;

        // Preserve existing images for variants when updating
        if (variants && Array.isArray(variants)) {
          product.variants = variants.map((v, index) => {
            const existingVariant = product.variants?.[index];
            return {
              ...v,
              images: existingVariant?.images || []
            };
          });
        } else {
          product.variants = [];
        }
      } else {
        product.variantConfig = undefined;
        product.variants = [];
      }
    }

    if (hasVariants && variantConfig) {
      if (!variantConfig.primaryAttribute) variantConfig.primaryAttribute = undefined;
      if (!variantConfig.subAttribute) variantConfig.subAttribute = undefined;
    }

    const attributeValidationError = await validateAttributeTypes(
      attributes !== undefined ? attributes : product.attributes,
      hasVariants !== undefined ? hasVariants : product.hasVariants,
      hasVariants !== undefined ? (hasVariants ? variantConfig : undefined) : product.variantConfig,
      variants !== undefined ? variants : product.variants
    );
    if (attributeValidationError) {
      return res.status(400).json({ message: attributeValidationError });
    }

    if (name !== undefined) {
      if (!name || !name.trim()) {
        return res.status(400).json({ message: 'Name is required' });
      }
      const normalizedName = name.trim();
      const slug = slugify(normalizedName);
      const existingSlug = await Product.findOne({ slug, _id: { $ne: id }, isDeleted: false });
      if (existingSlug) {
        return res.status(400).json({ message: 'Slug already exists' });
      }
      product.name = normalizedName;
      product.slug = slug;
    }

    if (description !== undefined) {
      if (!description || !description.trim()) {
        return res.status(400).json({ message: 'Description is required' });
      }
      product.description = description.trim();
    }

    let categoryChanged = false;
    let requestedCategoryId = categoryId;

    if (categoryId !== undefined) {
      if (!isValidObjectId(categoryId)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }
      const category = await Category.findOne({ _id: categoryId, isActive: true });
      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }
      product.category = categoryId;
      categoryChanged = true;
    }

    if (subcategoryId !== undefined) {
      if (!isValidObjectId(subcategoryId)) {
        return res.status(400).json({ message: 'Invalid subcategory ID' });
      }
      const subcategory = await Subcategory.findOne({ _id: subcategoryId, isActive: true });
      if (!subcategory) {
        return res.status(404).json({ message: 'Subcategory not found' });
      }
      const parentCategoryId = categoryId !== undefined ? categoryId : product.category.toString();
      if (subcategory.category.toString() !== parentCategoryId) {
        return res.status(400).json({ message: 'Subcategory does not belong to the specified category' });
      }
      product.subcategory = subcategoryId;
    }

    if (categoryChanged && subcategoryId === undefined) {
      const currentSubcategory = await Subcategory.findOne({ _id: product.subcategory, isActive: true });
      if (!currentSubcategory) {
        return res.status(400).json({ message: 'Current subcategory is not active or does not exist' });
      }
      if (currentSubcategory.category.toString() !== requestedCategoryId) {
        return res.status(400).json({ message: 'Cannot change category without updating the subcategory to one that belongs to the new category' });
      }
    }

    if (shortDescription !== undefined) product.shortDescription = shortDescription;
    if (brand !== undefined) product.brand = brand;
    if (price !== undefined) product.price = price;
    if (compareAtPrice !== undefined) product.compareAtPrice = compareAtPrice;
    if (costPrice !== undefined) product.costPrice = costPrice;
    if (currency !== undefined) product.currency = currency;
    if (reorderLevel !== undefined) product.reorderLevel = reorderLevel;
    if (inventoryStatus !== undefined) product.inventoryStatus = inventoryStatus;
    if (weight !== undefined) product.weight = weight;
    if (dimensions !== undefined) product.dimensions = dimensions;
    if (images !== undefined) product.images = images;
    if (tags !== undefined) product.tags = tags;
    if (attributes !== undefined) {
      product.attributes = attributes.filter(a => a.attribute && a.attribute.trim() !== '');
    }
    if (isPublished !== undefined) product.isPublished = !!isPublished;
    if (isFeatured !== undefined) product.isFeatured = !!isFeatured;

    // BUILD SKUs
    let finalSkus = [];
    let aggregateStock = 0;
    const currentSlug = product.slug;

    if (product.hasVariants && product.variants && Array.isArray(product.variants)) {
      product.variants.forEach(variant => {
        const pVal = variant.primaryValue;
        if (product.variantConfig?.subAttribute && variant.subVariants && Array.isArray(variant.subVariants)) {
          variant.subVariants.forEach(sub => {
            const sVal = sub.subValue;
            const existingSku = product.skus ? product.skus.find(s => s.primaryValue === pVal && s.subValue === sVal) : undefined;
            const skuString = `${currentSlug}-${slugify(pVal)}-${slugify(sVal)}`.toUpperCase();

            const newStock = sub.stock !== undefined && sub.stock !== '' ? Number(sub.stock) : (existingSku ? existingSku.stock : 0);
            const newPrice = sub.price !== undefined && sub.price !== '' ? Number(sub.price) : (existingSku ? existingSku.price : (product.price || 0));

            finalSkus.push({
              _id: existingSku ? existingSku._id : undefined,

              sku: skuString,

              primaryValue: pVal,
              subValue: sVal,

              stock: newStock,

              price: newPrice,

              compareAtPrice:
                compareAtPrice !== undefined
                  ? Number(compareAtPrice)
                  : existingSku?.compareAtPrice,

              costPrice:
                costPrice !== undefined
                  ? Number(costPrice)
                  : existingSku?.costPrice,

              images: sub.images || variant.images || existingSku?.images || [],
            });
            aggregateStock += newStock;
          });
        } else {
          const existingSku = product.skus ? product.skus.find(s => s.primaryValue === pVal && (!s.subValue || s.subValue === '')) : undefined;
          const skuString = `${currentSlug}-${slugify(pVal)}`.toUpperCase();

          const newStock = variant.stock !== undefined && variant.stock !== '' ? Number(variant.stock) : (existingSku ? existingSku.stock : 0);
          const newPrice = variant.price !== undefined && variant.price !== '' ? Number(variant.price) : (existingSku ? existingSku.price : (product.price || 0));

          finalSkus.push({
            _id: existingSku ? existingSku._id : undefined,

            sku: skuString,

            primaryValue: pVal,

            stock: newStock,

            price: newPrice,

            compareAtPrice:
              compareAtPrice !== undefined
                ? Number(compareAtPrice)
                : existingSku?.compareAtPrice,

            costPrice:
              costPrice !== undefined
                ? Number(costPrice)
                : existingSku?.costPrice,

            images: variant.images || existingSku?.images || [],
          });
          aggregateStock += newStock;
        }
      });
    } else {
      // Simple product
      const existingSku = (product.skus && product.skus.length > 0) ? (product.skus.find(s => !s.primaryValue && !s.subValue) || product.skus[0]) : undefined;
      const skuString = `${currentSlug}-DEFAULT`.toUpperCase();

      const skuStock = stock !== undefined && stock !== '' ? Number(stock) : (existingSku ? existingSku.stock : 0);
      const skuPrice = price !== undefined && price !== '' ? Number(price) : (existingSku ? existingSku.price : (product.price || 0));
      const skuCompare = compareAtPrice !== undefined ? Number(compareAtPrice) : (existingSku ? existingSku.compareAtPrice : product.compareAtPrice);
      const skuCost = costPrice !== undefined ? Number(costPrice) : (existingSku ? existingSku.costPrice : product.costPrice);

      finalSkus.push({
        _id: existingSku ? existingSku._id : undefined,

        sku: skuString,

        stock: skuStock,

        price: skuPrice,

        compareAtPrice: skuCompare,

        costPrice: skuCost,

        images: images || existingSku?.images || [],
      });
      aggregateStock = skuStock;
    }

    product.skus = finalSkus;
    product.stock = aggregateStock;

    // Keep legacy SKU during migration
    if (finalSkus.length > 0) {
      product.sku = finalSkus[0].sku;
    }

    await product.save();
    return res.json({ success: true, product });
  } catch (error) {
    console.error("===== UPDATE PRODUCT ERROR =====");
    console.error(error);
    console.error(error.stack);

    return next(new AppError(500, 'Internal server error'));
  }
};

const adminTogglePublish = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.isPublished = !product.isPublished;
    await product.save();

    return res.json({
      success: true,
      message: product.isPublished ? 'Product published successfully' : 'Product unpublished successfully',
      isPublished: product.isPublished
    });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

const adminDeleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.isDeleted = true;
    product.deletedAt = new Date();
    product.isPublished = false;
    await product.save();

    return res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    return next(new AppError(500, 'Internal server error'));
  }
};

module.exports = {
  adminGetProducts,
  adminGetProductById,
  adminCreateProduct,
  adminUpdateProduct,
  adminTogglePublish,
  adminDeleteProduct,
};
