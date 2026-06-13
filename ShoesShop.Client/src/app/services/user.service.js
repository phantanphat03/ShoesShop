import axiosClient from './axiosClient';

const userService = {
  getProfile: () => axiosClient.get('/auth/me').then(res => res.data),

  updateProfile: (data) => axiosClient.put('/auth/me', data),
};

export default userService;
