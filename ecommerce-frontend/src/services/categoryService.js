import api from '../lib/api';

class CategoryService {
  async getCategories() {
    const response = await api.get('/categories');
    return response;
  }

  async getSubcategories() {
    const response = await api.get('/subcategories');
    return response;
  }

  async getSubcategoriesByCategory(categoryId) {
    const response = await api.get(`/subcategories/category/${categoryId}`);
    return response;
  }
}

export const categoryService = new CategoryService();
