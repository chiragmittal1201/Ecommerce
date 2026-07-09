import api from '../lib/api';

export const adminService = {
  getDashboardMetrics: async () => {
    const response = await api.get('/admin/admin-dashboard');
    return response;
  },
  
  getProducts: async (params) => {
    // To be implemented in next phase
    const response = await api.get('/products', { params });
    return response;
  },

  getOrders: async (params) => {
    const response = await api.get('/orders', { params });
    return response;
  },

  getCustomers: async (params) => {
    const response = await api.get('/admin/all-users', { params });
    return response;
  },

  getCustomerDetails: async (id) => {
    const response = await api.get(`/admin/customers/${id}`);
    return response;
  }
};
