/**
 * Data adapters to translate backend models into frontend-friendly structures.
 * This ensures React UI components don't need to change even if the backend schema is different.
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const BASE_URL = API_URL.replace(/\/api\/?$/, '');

export const getFullImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  // Ensure path starts with slash
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_URL}${cleanPath}`;
};

const extractAttributeValues = (attributes, keyToMatch) => {
  if (!Array.isArray(attributes)) return [];

  const values = [];
  const lowerKey = keyToMatch.toLowerCase();

  attributes.forEach(attr => {
    if (attr.key && attr.key.toLowerCase() === lowerKey && attr.value) {
      // Split by comma to handle multiple values in one string (e.g. "Red, Blue")
      const parts = attr.value.split(',').map(s => s.trim()).filter(Boolean);
      values.push(...parts);
    }
  });

  // Return unique values
  return [...new Set(values)];
};

// Format product to match frontend expectations
export const transformProduct = (product) => {
  if (!product) return null;

  const mappedImages = product.images?.map(img => getFullImageUrl(img.path)) || [];
  const primaryImage = product.images?.find(img => img.isPrimary)?.path || product.images?.[0]?.path;

  const mappedVariants = product.variants?.map(variant => ({
    ...variant,
    images: variant.images?.map(img => getFullImageUrl(img.path)) || [],
  })) || [];

  const mappedSkus = product.skus?.map(sku => ({
    ...sku,
    images: sku.images?.map(img => getFullImageUrl(img.path)) || [],
  })) || [];

  return {
    ...product,
    id: product._id || product.id,
    skus: mappedSkus,

    // Core details
    name: product.name || '',
    category: product.category?.name || product.category || '',
    brand: product.brand || '', // Missing in backend, return empty string

    // Pricing
    price: product.price || 0,
    originalPrice: product.compareAtPrice || null,

    // Images
    images: mappedImages,
    image: getFullImageUrl(primaryImage),

    // Meta / Ratings
    rating: product.averageRating || null,
    reviews: product.totalReviews || null,

    // Variants / Stock (Backend uses generic key-value attributes)
    variants: mappedVariants,
    availability: product.inventoryStatus || 'in-stock',
    colors: extractAttributeValues(product.attributes, 'Color'),
    sizes: extractAttributeValues(product.attributes, 'Size'),
    availableColors: extractAttributeValues(product.attributes, 'Color'),
    availableSizes: extractAttributeValues(product.attributes, 'Size'),
  };
};

export const transformProductList = (products) => {
  if (!Array.isArray(products)) return [];
  return products.map(transformProduct);
};

// Format cart to match frontend expectations.
//
// Key normalizations:
//   item._id        → item.cartItemId  (what CartItem component uses as key + action ID)
//   item.priceSnapshot → item.price    (what CartItem/ProductPrice expects)
//   cart.subtotal + cart.itemCount preserved directly from backend
export const transformCart = (cart) => {
  if (!cart) return null;

  return {
    ...cart,
    id: cart._id,
    // Preserve backend-calculated totals
    subtotal: cart.subtotal ?? 0,
    itemCount: cart.itemCount ?? 0,
    items: (cart.items ?? []).map(item => ({
      ...item,
      // canonical IDs
      id: item._id,
      cartItemId: item._id,  // CartItem component uses cartItemId as key and action param
      // price alias — CartItem/ProductPrice reads item.price
      price: item.priceSnapshot ?? 0,
      sku: item.sku,
      primaryVariantValue: item.primaryVariantValue,
      subVariantValue: item.subVariantValue,
      // product — safely transform even with partial projection from cart populate
      product: transformProduct(item.product),
    })),
  };
};

// Format order to match frontend expectations
export const transformOrder = (order) => {
  if (!order) return null;

  return {
    ...order,
    id: order._id,
    orderId: order._id, // Some UI might use orderId
    date: order.createdAt,
    items: order.items?.map(item => {
      const parseImage = (img) => {
        if (!img) return null;
        if (typeof img === 'string') {
          const match = img.match(/path:\s*'([^']+)'/);
          if (match) return getFullImageUrl(match[1]);
          return getFullImageUrl(img);
        }
        return getFullImageUrl(img.path || img);
      };

      return {
        ...item,
        id: item.productId,
        // Construct a synthetic product from the snapshot so historical rendering works
        // even if the original product is deleted.
        product: {
          id: item.productId,
          name: item.productName,
          slug: item.slug,
          image: parseImage(item.image),
          price: item.unitPrice,
        }
      };
    }) || []
  };
};

// Format user to match frontend expectations
// The backend stores a single `name` field. We split it here so every
// consumer (AuthContext, Profile, Dashboard, Header) gets firstName/lastName
// without duplicating the split logic across the app.
export const transformUser = (user) => {
  if (!user) return null;

  const nameParts = (user.name || '').trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

  return {
    ...user,
    id: user._id,
    firstName,
    lastName,
  };
};
