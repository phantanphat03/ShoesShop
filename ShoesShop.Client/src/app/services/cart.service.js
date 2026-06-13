import axiosClient from './axiosClient';

const cartService = {
  getCart: async () => {
    const res = await axiosClient.get('/carts');
    return res.data;
  },

  addItem: (inventoryId, quantity) =>
    axiosClient.post('/carts/items', { inventoryId, quantity }).then(res => res.data),

  updateItem: (itemId, quantity) =>
    axiosClient.put(`/carts/items/${itemId}`, { quantity }).then(res => res.data),

  removeItem: (itemId) =>
    axiosClient.delete(`/carts/items/${itemId}`),

  clearCart: () =>
    axiosClient.delete('/carts/clear'),
};

export default cartService;
