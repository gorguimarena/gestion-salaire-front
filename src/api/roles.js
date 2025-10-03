import axiosClient from './axiosClient.js';

export const rolesApi = {
  getAll: async () => {
    const response = await axiosClient.get('/users/roles');
    return response.data;
  },
};