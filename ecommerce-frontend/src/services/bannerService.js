import api from '../lib/api';
import { getFullImageUrl } from '../utils/adapters';

class BannerService {
  transformBanner(banner) {
    if (!banner) return banner;

    return {
      ...banner,
      image: getFullImageUrl(banner.image),
    };
  }

  async getBanners() {
    const response = await api.get('/banners');
    const banners = response.banners || response;

    return Array.isArray(banners)
      ? banners.map((banner) => this.transformBanner(banner))
      : banners;
  }

  async getBannerById(id) {
    const response = await api.get(`/banners/${id}`);
    const banner = response.banner || response;

    return this.transformBanner(banner);
  }

  async createBanner(formData) {
    return await api.post('/banners', formData);
  }

  async updateBanner(id, formData) {
    return await api.put(`/banners/${id}`, formData);
  }

  async deleteBanner(id) {
    return await api.delete(`/banners/${id}`);
  }
}

export const bannerService = new BannerService();