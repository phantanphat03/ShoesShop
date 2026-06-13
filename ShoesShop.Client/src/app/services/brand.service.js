import axiosClient from './axiosClient';

const BrandService = {
  getAllBrands: async () => {
    const res = await axiosClient.get('/brands');
    return res.data;
  },
  getBrandById: async (id) => {
    const res = await axiosClient.get(`/brands/${id}`);
    return res.data;
  }
};

export default BrandService;
