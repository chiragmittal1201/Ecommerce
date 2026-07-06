import api from '../lib/api';
import { transformCart } from '../utils/adapters';

// ─── Helpers ─────────────────────────────────────────────────────────────────

// Backend always returns { success, cart } — unwrap and transform.
const unwrapCart = (response) => {
  const raw = response?.cart ?? response;
  return transformCart(raw);
};

// ─── CartService ──────────────────────────────────────────────────────────────

class CartService {
  async getCart() {
    // GET /api/cart → { success, cart }
    const response = await api.get('/cart');
    return unwrapCart(response);
  }

  async addToCart(productId, quantity = 1, selectedColor = null, selectedSize = null) {
    // POST /api/cart/add — backend reads req.body.product (NOT productId), plus variants
    const response = await api.post('/cart/add', { 
      product: productId, 
      quantity, 
      selectedColor, 
      selectedSize 
    });
    return unwrapCart(response);
  }

  async updateCartItem(itemId, quantity) {
    // PUT /api/cart/item/:itemId — backend reads req.body.quantity
    const response = await api.put(`/cart/item/${itemId}`, { quantity });
    return unwrapCart(response);
  }

  async removeCartItem(itemId) {
    // DELETE /api/cart/item/:itemId
    const response = await api.delete(`/cart/item/${itemId}`);
    return unwrapCart(response);
  }

  async clearCart() {
    // DELETE /api/cart/clear
    const response = await api.delete('/cart/clear');
    return unwrapCart(response);
  }
}

export const cartService = new CartService();
