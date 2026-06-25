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
  },

  getProductsByCategory: async (categoryId) => {
    // Uses the existing backend query parameter filtering
    const res = await api.get(`/products?categories=${categoryId}`);
    const data = res.data;
    
    if (data && Array.isArray(data.products)) {
      data.products = data.products.map(mapProduct);
    } else if (data && !data.products) {
      data.products = [];
    }
    return data;
  },

  searchProducts: async (searchTerm) => {
    // Temporary fallback: fetches all products and filters locally.
    // TODO: Implement a backend search endpoint (e.g., /products?search=...) for better performance
    const res = await api.get('/products');
    const data = res.data;
    
    if (data && Array.isArray(data.products)) {
      let mapped = data.products.map(mapProduct);
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        mapped = mapped.filter(p => 
          p.title.toLowerCase().includes(term) || 
          p.description.toLowerCase().includes(term)
        );
      }
      data.products = mapped;
    } else if (data && !data.products) {
      data.products = [];
    }
    return data;
  },

  getFeaturedProducts: async () => {
    // Temporary fallback: fetches all products and slices the first 4.
    // TODO: Implement a dedicated backend endpoint for featured items (e.g., /products/featured)
    const res = await api.get('/products');
    const data = res.data;
    
    if (data && Array.isArray(data.products)) {
      data.products = data.products.map(mapProduct).slice(0, 4);
    } else if (data && !data.products) {
      data.products = [];
    }
    return data;
  },

  getRelatedProducts: async (productId) => {
    // Temporary fallback: fetches all products, removes the current one, and returns 4.
    // TODO: Implement a dedicated backend endpoint for related items (e.g., /products/:id/related)
    const res = await api.get('/products');
    const data = res.data;
    
    if (data && Array.isArray(data.products)) {
      data.products = data.products
        .map(mapProduct)
        .filter(p => p.id !== productId)
        .slice(0, 4);
    } else if (data && !data.products) {
      data.products = [];
    }
    return data;
  }
};

export default ProductService;
