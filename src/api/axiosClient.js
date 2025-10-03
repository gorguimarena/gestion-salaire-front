import axios from 'axios';
import { useAuthStore } from '../store/authStore.js';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important pour envoyer les cookies
});

// Request interceptor pour ajouter le token JWT et company-id
axiosClient.interceptors.request.use(
  (config) => {
    const { token, selectedCompany } = useAuthStore.getState();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (selectedCompany) {
      config.headers['x-company-id'] = selectedCompany.id;
      console.log('AxiosClient - Adding x-company-id header:', selectedCompany.id);
    } else {
      console.log('AxiosClient - No selectedCompany, not adding x-company-id header');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor pour gérer les erreurs
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't auto-redirect for 401 errors
    // Let individual components handle authentication errors appropriately
    // Only redirect for 401 on login/register pages or when explicitly needed
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      // Only auto-logout on auth-related pages
      if (currentPath === '/login' || currentPath === '/register' || currentPath === '/') {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
      // For other pages, let the component handle the 401 error
    }
    return Promise.reject(error);
  }
);

export default axiosClient;