import api from './axiosClient';

export const attendanceApi = {
  create: (data) => api.post('/attendance', data),

  list: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/attendance?${queryString}`);
  },

  listByEmployee: (employeeId, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/attendance/employee/${employeeId}?${queryString}`);
  },

  update: (id, data) => api.put(`/attendance/${id}`, data),

  validate: (id) => api.post(`/attendance/${id}/validate`),

  bulkCreate: (attendances) => api.post('/attendance/bulk', { attendances }),

  markDaily: (data) => api.post('/attendance/daily', data),

  getToday: () => api.get('/attendance/today'),
};
