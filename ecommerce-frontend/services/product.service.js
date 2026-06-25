import api from '../lib/api';

const mapProduct = (p) => {
  // Map category
  let mappedCategory = { id: 'unknown', title: 'Unknown' };
  if (p.category) {
    if (typeof p.category === 'object') {
      mappedCategory = {
        id: p.category._id || p.category.id || 'unknown',
        title: p.category.name || p.category.title || 'Unknown'
      };
    } else {
      mappedCategory = { id: String(p.category), title: String(p.category) };
    }
  }
  
  // Ensure title is not empty to prevent title[0].toUpperCase() from crashing
  if (!mappedCategory.title) {
    mappedCategory.title = 'Unknown';
  }

  // Map images
  let mappedImages = [];
  if (Array.isArray(p.images) && p.images.length > 0) {
    mappedImages = p.images.map(img => {
      if (typeof img === 'object') {
        return { publicUrl: img.url || img.publicUrl || '' };
      }
      return { publicUrl: img };
    });
  }
  
  // Fallback image if none
  if (mappedImages.length === 0) {
    mappedImages = [{ publicUrl: '/images/e-commerce/home/article1.jpg' }];
  }

  return {
    ...p,
    id: p._id || p.id || 'unknown_id',
    title: p.name || p.title || 'Untitled',
    categories: [mappedCategory],
    image: mappedImages,
    price: p.price || 0,
    description: p.description || 'No description available.',
    rating: p.rating || 0
  };
};

const ProductService = {
  getProducts: async () => {
    const res = await api.get('/products');
    const data = res.data;
    
    // Defensive mapping to match the homepage's expected structure
    if (data && Array.isArray(data.products)) {
      data.products = data.products.map(mapProduct);
    } else if (data && !data.products) {
      data.products = [];
    }
    
    return data;
  },

  getProductById: async (id) => {
    const res = await api.get(`/products/${id}`);
    const p = res.data.product || res.data; // backend might return { success: true, product: {...} } or just {...}
    return mapProduct(p);
  }
};

export default ProductService;
