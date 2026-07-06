import api from '../lib/api';
import { transformUser } from '../utils/adapters';

class AuthService {
  async login(credentials) {
    // backend expects { emailOrPhone, password }
    const response = await api.post('/auth/login', credentials);
    return response;
  }

  async signup(userData) {
    const response = await api.post('/auth/signup', userData);
    return response;
  }

  async googleLogin(token) {
    const response = await api.post('/auth/google-login', { token });
    return response;
  }

  async verifyEmail(token) {
    const response = await api.get(`/auth/verify-email/${token}`);
    return response;
  }

  async getProfile() {
    const response = await api.get('/auth/profile');
    if (response && response.user) {
      response.user = transformUser(response.user);
    }
    return response;
  }

  async updateProfile(profileData) {
    const response = await api.put('/auth/update_profile', profileData);
    if (response && response.updatedUser) {
      response.updatedUser = transformUser(response.updatedUser);
    }
    return response;
  }

  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email });
    return response;
  }

  async resetPassword(token, newPassword) {
    const response = await api.post(`/auth/reset-password/${token}`, { newPassword });
    return response;
  }

  async changePassword(credentials) {
    const response = await api.patch('/auth/change-password', credentials);
    return response;
  }
}

export const authService = new AuthService();
