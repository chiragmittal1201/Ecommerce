import api from '../lib/api';

export const adminDeliveryService = {
  getAdapters: async () => {
    const response = await api.get('/admin/delivery/adapters');
    return response;
  },
  getSettings: async () => {
    const response = await api.get('/admin/delivery/settings');
    return response;
  },
  updateSettings: async (data) => {
    const response = await api.put('/admin/delivery/settings', data);
    return response;
  },
  getProviders: async () => {
    const response = await api.get('/admin/delivery/providers');
    return response;
  },
  createProvider: async (data) => {
    const response = await api.post('/admin/delivery/providers', data);
    return response;
  },
  updateProvider: async (id, data) => {
    const response = await api.put(`/admin/delivery/providers/${id}`, data);
    return response;
  },
  toggleProvider: async (id, isEnabled) => {
    const response = await api.put(`/admin/delivery/providers/${id}`, { isEnabled });
    return response;
  },
  deleteProvider: async (id) => {
    const response = await api.delete(`/admin/delivery/providers/${id}`);
    return response;
  },
  getZones: async () => {
    const response = await api.get('/admin/delivery/zones');
    return response;
  },
  createZone: async (data) => {
    const response = await api.post('/admin/delivery/zones', data);
    return response;
  },
  updateZone: async (id, data) => {
    const response = await api.put(`/admin/delivery/zones/${id}`, data);
    return response;
  },
  deleteZone: async (id) => {
    const response = await api.delete(`/admin/delivery/zones/${id}`);
    return response;
  },
  getMethods: async () => {
    const response = await api.get('/admin/delivery/methods');
    return response;
  },
  createMethod: async (data) => {
    const response = await api.post('/admin/delivery/methods', data);
    return response;
  },
  updateMethod: async (id, data) => {
    const response = await api.put(`/admin/delivery/methods/${id}`, data);
    return response;
  },
  deleteMethod: async (id) => {
    const response = await api.delete(`/admin/delivery/methods/${id}`);
    return response;
  },
  getRules: async () => {
    const response = await api.get('/admin/delivery/rules');
    return response;
  },
  createRule: async (data) => {
    const response = await api.post('/admin/delivery/rules', data);
    return response;
  },
  updateRule: async (id, data) => {
    const response = await api.put(`/admin/delivery/rules/${id}`, data);
    return response;
  },
  deleteRule: async (id) => {
    const response = await api.delete(`/admin/delivery/rules/${id}`);
    return response;
  }
};
