import api from '../lib/api';

export const adminContactService = {
  getMessages: async (params) => {
    const response = await api.get('/admin/contact-messages', { params });
    return response;
  },

  getMessageById: async (id) => {
    const response = await api.get(`/admin/contact-messages/${id}`);
    return response;
  },

  updateMessage: async (id, data) => {
    const response = await api.patch(`/admin/contact-messages/${id}`, data);
    return response;
  },

  deleteMessage: async (id) => {
    const response = await api.delete(`/admin/contact-messages/${id}`);
    return response;
  }
};
