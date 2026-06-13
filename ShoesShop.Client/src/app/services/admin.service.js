import axiosClient from './axiosClient';

const adminService = {
  getStats: () => axiosClient.get('/admin/stats').then(res => res.data),
  getCharts: (days = 30) => axiosClient.get('/admin/stats/charts', { params: { days } }).then(res => res.data),

  getAllOrders: (params) => axiosClient.get('/admin/orders', { params }).then(res => res.data),
  getOrderDetail: (id) => axiosClient.get(`/admin/orders/${id}`).then(res => res.data),
  updateOrderStatus: (id, status) => axiosClient.put(`/admin/orders/${id}/status`, { status }),
  updateOrderNote: (id, note) => axiosClient.patch(`/admin/orders/${id}/note`, { note }),
  bulkUpdateOrderStatus: (orderIds, status) =>
    axiosClient.post('/admin/orders/bulk-status', { orderIds, status }).then(res => res.data),
  exportOrdersCSV: (params) =>
    axiosClient.get('/admin/orders/export', { params, responseType: 'blob' }),

  getAllUsers: (params) => axiosClient.get('/admin/users', { params }).then(res => res.data),
  updateUserRole: (id, role_name) => axiosClient.put(`/admin/users/${id}/role`, { role_name }),
  getUserOrders: (id) => axiosClient.get(`/admin/users/${id}/orders`).then(res => res.data),

  getAllRatings: (params) => axiosClient.get('/admin/ratings', { params }).then(res => res.data),
  deleteRating: (id) => axiosClient.delete(`/admin/ratings/${id}`),

  getInventoryReport: (params) => axiosClient.get('/admin/inventory-report', { params }).then(res => res.data),

  getShopSettings: () => axiosClient.get('/admin/settings').then(res => res.data),
  updateShopSettings: (data) => axiosClient.put('/admin/settings', data),

  getAllBrands: () => axiosClient.get('/admin/brands').then(res => res.data),
  createBrand: (name) => axiosClient.post('/admin/brands', { name }),
  updateBrand: (id, name) => axiosClient.put(`/admin/brands/${id}`, { name }),
  deleteBrand: (id) => axiosClient.delete(`/admin/brands/${id}`),

  getProducts: (params) => axiosClient.get('/products', { params }).then(res => res.data),
  getProductById: (id) => axiosClient.get(`/products/${id}`).then(res => res.data),
  createProduct: (data) => axiosClient.post('/admin/products', data),
  updateProduct: (id, data) => axiosClient.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => axiosClient.delete(`/admin/products/${id}`),
  updateProductStatus: (id, status) => axiosClient.patch(`/admin/products/${id}/status`, { status }),
};

export default adminService;
