import axiosClient from './axiosClient';

const authService = {
  login: async (email, password) => {
    const response = await axiosClient.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (name, email, password, confirmPassword) => {
    return await axiosClient.post('/auth/register', { name, email, password, confirmPassword });
  },

  verifyEmail: async (token) => {
    return await axiosClient.post('/auth/verify-email', { token });
  },

  resendVerification: async (email) => {
    return await axiosClient.post('/auth/resend-verification', { email });
  },

  forgotPassword: async (email) => {
    return await axiosClient.post('/auth/forgot-password', { email });
  },

  resendResetPassword: async (email) => {
    return await axiosClient.post('/auth/resend-reset-password', { email });
  },

  changePassword: async (old_password, new_password, confirm_password) => {
    return await axiosClient.put('/auth/change-password', { old_password, new_password, confirm_password });
  },

  decodeToken: (token) => {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded;
    } catch {
      return null;
    }
  },

  getMe: () => axiosClient.get('/auth/me').then(res => res.data),

  refresh: () => axiosClient.post('/auth/refresh', {}).then(res => res.data),

  logout: () => axiosClient.post('/auth/logout').catch(() => {}),
};

export default authService;
