import axiosClient from './axiosClient.js';

export const paymentsApi = {
  getAll: async (employeeId) => {
    const params = employeeId ? { employeeId } : {};
    const response = await axiosClient.get('/payment', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await axiosClient.get(`/payment/${id}`);
    return response.data;
  },

  create: async (payment) => {
    const response = await axiosClient.post('/payment', payment);
    return response.data;
  },

  update: async (id, payment) => {
    const response = await axiosClient.put(`/payment/${id}`, payment);
    return response.data;
  },

  delete: async (id) => {
    await axiosClient.delete(`/payment/${id}`);
  },
};