import axiosClient from './axiosClient.js';

export const employeesApi = {
  getAll: async () => {
    const response = await axiosClient.get('/employee');
    return response.data;
  },

  getById: async (id) => {
    const response = await axiosClient.get(`/employee/${id}`);
    return response.data;
  },

  search: async (query, date = null, limit = 50) => {
    const params = new URLSearchParams({ q: query, limit: limit.toString() });
    if (date) {
      params.append('date', date);
    }
    const response = await axiosClient.get(`/employee/search?${params}`);
    return response.data;
  },

  create: async (employee) => {
    const response = await axiosClient.post('/employee', { employeeData: employee });
    return response.data;
  },

  update: async (id, employee) => {
    const response = await axiosClient.put(`/employee/${id}`, employee);
    return response.data;
  },

  delete: async (id) => {
    await axiosClient.delete(`/employee/${id}`);
  },

  markAttendance: async (id) => {
    const response = await axiosClient.post(`/employee/${id}/mark-attendance`);
    return response.data;
  },
};