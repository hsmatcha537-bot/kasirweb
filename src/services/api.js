import axios from 'axios';

const DEFAULT_API_URL = (import.meta.env.VITE_API_URL || 'https://kasirbackend.vercel.app/api').replace(/\/+$/, '');
const API_BASE_URL = (localStorage.getItem('kasir_api_url') || DEFAULT_API_URL).replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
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
    const err = new Error(message);
    err.status = error.response?.status;
    err.code = error.code;
    return Promise.reject(err);
  }
);

export const setApiBaseUrl = (url) => {
  const cleanUrl = (url || '').trim().replace(/\/+$/, '');
  if (!cleanUrl) {
    localStorage.removeItem('kasir_api_url');
    api.defaults.baseURL = DEFAULT_API_URL;
    return DEFAULT_API_URL;
  }
  localStorage.setItem('kasir_api_url', cleanUrl);
  api.defaults.baseURL = cleanUrl;
  return cleanUrl;
};

export const resetApiBaseUrl = () => {
  localStorage.removeItem('kasir_api_url');
  api.defaults.baseURL = DEFAULT_API_URL;
  return DEFAULT_API_URL;
};

export const getApiBaseUrl = () => api.defaults.baseURL;

export default api;
