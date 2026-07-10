import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Inject Authorization token
api.interceptors.request.use(
  (config) => {
    // Assuming the token is stored in localStorage. 
    // This can be adapted if using a different storage mechanism.
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Allow browser to set correct Content-Type (with boundary) for FormData
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Format errors consistently
api.interceptors.response.use(
  (response) => {
    // Standardize all successful data responses
    return response.data;
  },
  (error) => {
    // Format error response so services receive predictable error objects
    const formattedError = {
      message: 'An unexpected error occurred',
      status: error.response?.status || 500,
      originalError: error,
    };

    if (error.response && error.response.data) {
      // Use backend-provided message if available
      formattedError.message = error.response.data.message || formattedError.message;
    } else if (error.request) {
      formattedError.message = 'Network error. Please check your connection.';
    }

    // Optional: Handle global 401 Unauthorized (e.g., dispatch logout event)
    if (formattedError.status === 401) {
      console.warn('Unauthorized access - potentially expired token.');
      // window.dispatchEvent(new Event('auth-unauthorized'));
    }

    return Promise.reject(formattedError);
  }
);

export default api;
