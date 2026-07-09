import api from '../lib/api';

export const deliveryService = {
  getMethods: async () => {
    return await api.get('/delivery/methods');
  },
  trackShipment: async (trackingNumber) => {
    return await api.get(`/delivery/track/${trackingNumber}`);
  }
};
