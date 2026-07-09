import api from '../lib/api';

export const paymentService = {
  getConfig: async () => {
    try {
      return await api.get('/payments/config'); // interceptor returns response.data
    } catch (error) {
      throw error;
    }
  },

  createSession: async (data) => {
    try {
      return await api.post('/payments/create-session', data); // interceptor returns response.data
    } catch (error) {
      throw error;
    }
  },

  verifyPayment: async (data) => {
    try {
      return await api.post('/payments/verify', data); // interceptor returns response.data
    } catch (error) {
      throw error;
    }
  }
};
