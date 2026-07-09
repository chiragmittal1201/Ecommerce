import api from '../lib/api';
import { transformOrder } from '../utils/adapters';

class OrderService {
  async createOrder(orderData) {
    const response = await api.post('/orders', orderData);
    // Backend returns { success, order }
    const order = response?.order ?? response;
    return transformOrder(order);
  }

  async getMyOrders() {
    // Backend returns { success: true, orders: [...] }
    const response = await api.get('/orders/my-orders');
    const orders = response?.orders ?? [];
    return orders.map(transformOrder);
  }

  async getOrderById(id) {
    // Backend returns { success: true, order: {...} }
    const response = await api.get(`/orders/${id}`);
    const order = response?.order ?? response;
    return transformOrder(order);
  }

  // Admin Methods
  async getOrders(params) {
    const response = await api.get('/orders', { params });
    const orders = response?.orders ?? [];
    return {
      orders: orders.map(transformOrder),
      pagination: response?.pagination
    };
  }

  async updateOrderStatus(id, status) {
    const response = await api.put(`/orders/${id}/status`, { status });
    const order = response?.order ?? response;
    return transformOrder(order);
  }
}

export const orderService = new OrderService();
