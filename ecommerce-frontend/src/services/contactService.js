import api from '../lib/api';

export const contactService = {
  submitMessage: async (data) => {
    const response = await api.post('/contact', data);
    return response;
  }
};
