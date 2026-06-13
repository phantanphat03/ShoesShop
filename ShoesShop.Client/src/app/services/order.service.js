import axiosClient from './axiosClient';

const orderService = {
  createOrder: (payload) =>
    axiosClient.post('/orders', payload).then(res => res.data),

  getMyOrders: () =>
    axiosClient.get('/orders').then(res => res.data),

  getOrderById: (id) =>
    axiosClient.get(`/orders/${id}`).then(res => res.data),

  cancelOrder: (id) => axiosClient.put(`/orders/${id}/cancel`),

  confirmPaymentReturn: (orderCode) =>
    axiosClient.post(`/payment/confirm-return?orderCode=${orderCode}`),

  checkPaymentStatus: (orderCode) =>
    axiosClient.get(`/payment/check-status/${orderCode}`).then(res => res.data ?? res),

  checkVnpayStatus: (orderCode) =>
    axiosClient.get(`/payment/vnpay-check/${orderCode}`),

  confirmVnpayReturn: (params) =>
    axiosClient.post('/payment/vnpay-confirm-return', { params }),
};

export default orderService;
