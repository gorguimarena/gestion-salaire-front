import axiosClient from './axiosClient.js';

export const companiesApi = {
  getAll: async () => {
    const response = await axiosClient.get('/company');
    return response.data;
  },

  getById: async (id) => {
    const response = await axiosClient.get(`/company/${id}`);
    return response.data;
  },

  create: async (company) => {
    const response = await axiosClient.post('/company', company, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  update: async (id, company) => {
    const response = await axiosClient.put(`/company/${id}`, company);
    return response.data;
  },

  delete: async (id) => {
    await axiosClient.delete(`/company/${id}`);
  },
};