import axiosClient from './axiosClient.js';

export const authApi = {
  login: async (credentials) => {
    const response = await axiosClient.post('/users/login', credentials);
    return response.data;
  },

  logout: async () => {
    await axiosClient.post('/users/logout');
  },

  getProfile: async () => {
    const response = await axiosClient.get('/users/me');
    return response.data;
  },
};