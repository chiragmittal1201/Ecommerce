import api from '../lib/api';

class WishlistService {
  async getWishlist() {
    const response = await api.get('/wishlist');
    return response.wishlist;
  }

  async addToWishlist(productId) {
    const response = await api.post(`/wishlist/${productId}`);
    return response.wishlist;
  }

  async removeFromWishlist(productId) {
    const response = await api.delete(`/wishlist/${productId}`);
    return response.wishlist;
  }
}

export const wishlistService = new WishlistService();
