import axiosClient from './axiosClient.js';

export const payrunsApi = {
  getAll: async () => {
    const response = await axiosClient.get('/payrun');
    return response.data;
  },

  getById: async (id) => {
    const response = await axiosClient.get(`/payrun/${id}`);
    return response.data;
  },

  create: async (payrun) => {
    const response = await axiosClient.post('/payrun', payrun);
    return response.data;
  },

  update: async (id, payrun) => {
    const response = await axiosClient.put(`/payrun/${id}`, payrun);
    return response.data;
  },

  approve: async (id) => {
    const response = await axiosClient.put(`/payrun/${id}/approve`);
    return response.data;
  },

  delete: async (id) => {
    await axiosClient.delete(`/payrun/${id}`);
  },
};

export const payslipsApi = {
  getAll: async () => {
    const response = await axiosClient.get('/payslip');
    return response.data;
  },

  getById: async (id) => {
    const response = await axiosClient.get(`/payslip/${id}`);
    return response.data;
  },

  create: async (payslip) => {
    const response = await axiosClient.post('/payslip', payslip);
    return response.data;
  },

  update: async (id, payslip) => {
    const response = await axiosClient.put(`/payslip/${id}`, payslip);
    return response.data;
  },

  delete: async (id) => {
    await axiosClient.delete(`/payslip/${id}`);
  },
};