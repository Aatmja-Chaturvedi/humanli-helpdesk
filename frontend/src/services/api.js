import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();

const normalizeApiBaseUrl = (url) => {
  if (!url) return '/api';
  let cleaned = url.replace(/\/+$/, '');
  if (cleaned.endsWith('/api/health')) {
    cleaned = cleaned.slice(0, -'/health'.length);
  }
  if (cleaned === '/api' || cleaned.endsWith('/api')) {
    return cleaned;
  }
  return `${cleaned}/api`;
};

const API_BASE_URL = normalizeApiBaseUrl(rawApiUrl);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('humanli_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthEndpoint = error.config?.url?.includes('/auth/login') ||
        error.config?.url?.includes('/auth/register');

      if (!isAuthEndpoint) {
        localStorage.removeItem('humanli_token');
        localStorage.removeItem('humanli_user');
        window.dispatchEvent(new Event('humanli:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.status === 405 && API_BASE_URL === '/api') {
    return 'API endpoint not configured: set VITE_API_URL in Vercel to your Render backend URL and redeploy.';
  }
  const data = error?.response?.data;
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join(' ');
  }
  return data?.message || error?.message || fallback;
};

export default api;
