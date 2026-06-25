import api from '../lib/api';

const AuthService = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { emailOrPhone: email, password });
    console.log('[DEBUG] Response from POST /api/auth/login:', res.data);
    const token = res.data.token;
    if (token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
      }
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    return res.data;
  },

  register: async (data) => {
    const res = await api.post('/auth/signup', data);
    return res.data;
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    api.defaults.headers.common['Authorization'] = '';
  },

  getCurrentUser: async () => {
    const res = await api.get('/auth/profile');
    console.log('[DEBUG] Response from GET /api/auth/profile:', res.data);
    return res.data.user;
  },

  forgotPassword: async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  resetPassword: async (token, newPassword) => {
    const res = await api.post(`/auth/reset-password/${token}`, { newPassword });
    return res.data;
  },

  verifyEmail: async (token) => {
    const res = await api.get(`/auth/verify-email/${token}`);
    return res.data;
  },
  
  setToken: (token) => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      api.defaults.headers.common['Authorization'] = '';
    }
  }
};

export default AuthService;
