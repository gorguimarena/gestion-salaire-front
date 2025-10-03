import axiosClient from './axiosClient.js';

export const usersApi = {
  getAll: async () => {
    const response = await axiosClient.get('/users/all');
    return response.data.data.users;
  },

  getByCompany: async (companyId) => {
    const response = await axiosClient.get(`/users/company/${companyId}`);
    return response.data.data.users;
  },

  create: async (userData) => {
    const response = await axiosClient.post('/users/register', userData);
    return response.data;
  },

  createForCompany: async (companyId, userData) => {
    const response = await axiosClient.post(`/users/company/${companyId}`, userData);
    return response.data;
  },

  update: async (id, userData) => {
    const response = await axiosClient.put(`/users/${id}`, userData);
    return response.data;
  },

  updateForCompany: async (companyId, userId, userData) => {
    const response = await axiosClient.put(`/users/company/${companyId}/${userId}`, userData);
    return response.data;
  },

  delete: async (id) => {
    await axiosClient.delete(`/users/${id}`);
  },

  deleteForCompany: async (companyId, userId) => {
    await axiosClient.delete(`/users/company/${companyId}/${userId}`);
  },
};