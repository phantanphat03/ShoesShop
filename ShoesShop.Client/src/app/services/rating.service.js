import axiosClient from './axiosClient';

const RatingService = {
  getByProduct: (productId) =>
    axiosClient.get(`/ratings/${productId}`).then(res => res.data),

  getMyRating: (productId) =>
    axiosClient.get(`/ratings/${productId}/me`).then(res => res.data),

  create: (productId, data) => axiosClient.post(`/ratings/${productId}`, data),

  update: (ratingId, data) => axiosClient.put(`/ratings/${ratingId}`, data),

  delete: (ratingId) => axiosClient.delete(`/ratings/${ratingId}`),
};

export default RatingService;
