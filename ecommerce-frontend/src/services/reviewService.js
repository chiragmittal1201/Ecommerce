import api from '../lib/api';

class ReviewService {
  async getProductReviews(productId) {
    const response = await api.get(`/reviews/product/${productId}`);
    return response;
  }

  async createReview(productId, reviewData) {
    const response = await api.post(`/reviews/${productId}`, reviewData);
    return response;
  }

  async updateReview(reviewId, reviewData) {
    const response = await api.put(`/reviews/${reviewId}`, reviewData);
    return response;
  }

  async deleteReview(reviewId) {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response;
  }
}

export const reviewService = new ReviewService();
