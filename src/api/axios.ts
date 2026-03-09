import axios from 'axios';

<<<<<<< HEAD
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://dmw-leave-management-system.onrender.com/api';

console.log('API Base URL:', API_BASE_URL); // Debug log

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
=======
const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
<<<<<<< HEAD
    console.log('Making request to:', (config.baseURL ?? '') + config.url); // Debug log
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const userData = JSON.parse(user);
        if (userData && userData.token) {
          config.headers.Authorization = `Bearer ${userData.token}`;
        }
      } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        localStorage.removeItem('user');
      }
    }
    return config;
  },
  (error) => {
<<<<<<< HEAD
    console.error('Request error:', error);
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
    return Promise.reject(error);
  }
);

<<<<<<< HEAD
// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('Response received from:', response.config.url); // Debug log
    return response;
  },
  (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.message,
      data: error.response?.data
    });
    
=======
// Add response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
    if (error.response?.status === 401) {
      // Token is invalid or expired
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;