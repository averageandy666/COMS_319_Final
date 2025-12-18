import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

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

export const fetchProducts = () => API.get('/products');
export const fetchProductsByCategory = (category) => API.get(`/products/category/${category}`);
export const fetchProductById = (id) => API.get(`/products/${id}`);

export const loginUser = (credentials) => API.post('/auth/login', credentials);
export const registerUser = (userData) => API.post('/auth/register', userData);

export const getCart = () => API.get('/user/cart');
export const addToCart = (productId) => API.post('/user/cart', { productId });
export const removeFromCart = (productId) => API.delete(`/user/cart/${productId}`);

export const getWishlist = () => API.get('/user/wishlist');
export const addToWishlist = (productId) => API.post('/user/wishlist', { productId });
export const removeFromWishlist = (productId) => API.delete(`/user/wishlist/${productId}`);

export default API;