import axios from 'axios';

const API_BASE_URL = localStorage.getItem('kasir_api_url') || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('kasir_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Terjadi kesalahan pada server';
    return Promise.reject(new Error(message));
  }
);

export const setApiBaseUrl = (url) => {
  localStorage.setItem('kasir_api_url', url);
  api.defaults.baseURL = url;
};

export const getApiBaseUrl = () => api.defaults.baseURL;

export default api;
