import api from '../lib/api';

export const adminPaymentService = {
  getPaymentSettings: async () => {
    try {
      const response = await api.get('/admin/payment-settings');
      return response; // lib/api interceptor already returns response.data
    } catch (error) {
      throw error;
    }
  },

  updatePaymentSettings: async (data) => {
    try {
      const response = await api.put('/admin/payment-settings', data);
      return response; // lib/api interceptor already returns response.data
    } catch (error) {
      throw error;
    }
  }
};
