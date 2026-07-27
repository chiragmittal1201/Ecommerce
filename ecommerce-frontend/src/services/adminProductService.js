import api from '../lib/api';

export const adminProductService = {
  getProducts: async (params = {}) => {
    const response = await api.get('/admin/products', { params });
    return response;
  },

  getProduct: async (id) => {
    const response = await api.get(`/admin/products/${id}`);
    return response.product;
  },

  createProduct: async (productData) => {
    const response = await api.post('/admin/products', productData);
    return response.product;
  },

  updateProduct: async (id, productData) => {
    const response = await api.put(`/admin/products/${id}`, productData);
    return response.product;
  },

  deleteProduct: async (id) => {
    const response = await api.delete(`/admin/products/${id}`);
    return response;
  },

  togglePublish: async (id) => {
    const response = await api.patch(`/admin/products/${id}/publish`);
    return response;
  },

  uploadImage: async (id, file, options = {}) => {
    const formData = new FormData();
    formData.append('image', file);
    if (options.altText) formData.append('altText', options.altText);
    if (options.isPrimary !== undefined) formData.append('isPrimary', options.isPrimary);
    if (options.sortOrder !== undefined) formData.append('sortOrder', options.sortOrder);
    if (options.variantId) formData.append('variantId', options.variantId);

    const response = await api.post(`/admin/products/${id}/images`, formData);
    return response;
  },

  deleteImage: async (productId, imageId, variantId = null) => {
    const url = variantId 
      ? `/admin/products/${productId}/images/${imageId}?variantId=${variantId}`
      : `/admin/products/${productId}/images/${imageId}`;
    const response = await api.delete(url);
    return response;
  },

  setPrimaryImage: async (productId, imageId, variantId = null) => {
    const url = variantId 
      ? `/admin/products/${productId}/images/${imageId}/primary?variantId=${variantId}`
      : `/admin/products/${productId}/images/${imageId}/primary`;
    const response = await api.patch(url);
    return response;
  },
};
