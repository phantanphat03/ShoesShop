import axiosClient from './axiosClient';

const InventoryService = {
    getByProductId: async (productId) => {
        const res = await axiosClient.get(`/inventories/${productId}`);
        return res.data;
    },
    createInventory: async (productId, data) => {
        return await axiosClient.post(`/admin/inventories/${productId}`, data);
    },
    updateInventory: async (id, data) => {
        return await axiosClient.put(`/admin/inventories/${id}`, data);
    },
    deleteInventory: async (id) => {
        return await axiosClient.delete(`/admin/inventories/${id}`);
    },
};

export default InventoryService;
