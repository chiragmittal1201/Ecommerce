import api from '../lib/api';

class AddressService {
  async getAddresses() {
    const response = await api.get('/addresses');
    return response;
  }

  async getAddress(id) {
    const response = await api.get(`/addresses/${id}`);
    return response;
  }

  async createAddress(addressData) {
    const response = await api.post('/addresses', addressData);
    return response;
  }

  async updateAddress(id, addressData) {
    const response = await api.put(`/addresses/${id}`, addressData);
    return response;
  }

  async deleteAddress(id) {
    const response = await api.delete(`/addresses/${id}`);
    return response;
  }
}

export const addressService = new AddressService();
