import axios from 'axios';

// Create axios instance with base configuration
const API = axios.create({
  baseURL: 'https://backend-beta-navy-64.vercel.app/api', // Added /api to match your backend routes
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor to add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common HTTP errors
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          window.location.href = '/login';
          break;
        case 403:
          // Forbidden - show access denied message
          console.error('Access denied:', data.message);
          break;
        case 404:
          // Not found
          console.error('Resource not found:', data.message);
          break;
        case 500:
          // Server error
          console.error('Server error:', data.message);
          break;
        default:
          console.error('API error:', data.message);
      }
    } else if (error.request) {
      // Network error - server not responding
      console.error('Network error: Server not responding');
    } else {
      // Other errors
      console.error('Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Helper functions for common API calls
export const apiHelper = {
  // GET request
  get: (url, config = {}) => API.get(url, config),
  
  // POST request
  post: (url, data, config = {}) => API.post(url, data, config),
  
  // PUT request
  put: (url, data, config = {}) => API.put(url, data, config),
  
  // DELETE request
  delete: (url, config = {}) => API.delete(url, config),
  
  // PATCH request
  patch: (url, data, config = {}) => API.patch(url, data, config),
};

export default API;