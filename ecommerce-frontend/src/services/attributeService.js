import api from '../lib/api';

export const attributeService = {
  getAttributes: async (params = {}) => {
    const response = await api.get('/attributes', { params });
    return response;
  },

  createAttribute: async (data) => {
    const response = await api.post('/attributes', data);
    return response;
  },
};
