import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hiresphere_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => {
    if (
      response.config?.responseType !== 'blob' &&
      (typeof response.data !== 'object' || response.data === null)
    ) {
      return Promise.reject(
        new Error('Unexpected non-JSON API response. Check VITE_API_BASE_URL configuration.')
      );
    }
    return response;
  },
  (error) => {
    const reqUrl = error.config?.url || '';
    const isAuthAttempt = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register');
    if (error.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem('hiresphere_token');
      window.dispatchEvent(new CustomEvent('hiresphere:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
