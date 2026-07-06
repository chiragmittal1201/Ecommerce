import api from '../lib/api';
import { transformProduct, transformProductList } from '../utils/adapters';

class ProductService {
  async getProducts(params = {}) {
    // Expected params could be page, limit, category, etc.
    const response = await api.get('/products', { params });
    // Assuming backend returns an array directly, or { products: [] }
    const productsList = response.products || response; 
    return Array.isArray(productsList) ? transformProductList(productsList) : productsList;
  }

  async getProductById(id) {
    const response = await api.get(`/products/${id}`);
    return transformProduct(response.product || response);
  }
}

export const productService = new ProductService();
