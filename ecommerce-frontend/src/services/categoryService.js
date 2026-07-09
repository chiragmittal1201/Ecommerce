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

  // Category Admin CRUD
  async createCategory(data) {
    const response = await api.post('/categories', data);
    return response;
  }

  async updateCategory(id, data) {
    const response = await api.put(`/categories/${id}`, data);
    return response;
  }

  async deleteCategory(id) {
    const response = await api.delete(`/categories/${id}`);
    return response;
  }

  // Subcategory Admin CRUD
  async createSubcategory(data) {
    const response = await api.post('/subcategories', data);
    return response;
  }

  async updateSubcategory(id, data) {
    const response = await api.put(`/subcategories/${id}`, data);
    return response;
  }

  async deleteSubcategory(id) {
    const response = await api.delete(`/subcategories/${id}`);
    return response;
  }
}

export const categoryService = new CategoryService();
