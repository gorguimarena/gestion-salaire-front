import axiosClient from './axiosClient.js';

export const qrAttendanceApi = {
  // Generate a new QR code for the current user
  generateQR: async () => {
    const response = await axiosClient.get('/qr-attendance/generate');
    return response.data.data;
  },

  // Get current QR code if it exists
  getCurrentQR: async () => {
    const response = await axiosClient.get('/qr-attendance/current');
    return response.data.data;
  },

  // Validate a scanned QR code (for vigiles)
  validateQR: async (qrData) => {
    const response = await axiosClient.post('/qr-attendance/validate', { qrData });
    return response.data;
  },
};