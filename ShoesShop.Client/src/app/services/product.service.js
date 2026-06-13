import axiosClient from './axiosClient';

const ProductService = {
    getAllProducts: async ({ page = 1, limit = 10, search = '', brandIds = [], minPrice = undefined, maxPrice = undefined, sortBy = undefined, sizes = [] } = {}) => {
        const params = new URLSearchParams();
        params.append('page', page);
        params.append('limit', limit);
        if (search) params.append('search', search);
        if (brandIds?.length > 0) brandIds.forEach(id => params.append('brand', id));
        if (minPrice != null) params.append('minPrice', minPrice);
        if (maxPrice != null) params.append('maxPrice', maxPrice);
        if (sortBy) params.append('sortBy', sortBy);
        if (sizes?.length > 0) sizes.forEach(s => params.append('sizes', s));

        const res = await axiosClient.get('/products', { params });
        return res.data;
    },

    getAllSizes: async () => {
        const res = await axiosClient.get('/products/sizes');
        return res.data;
    },

    getProductById: async (id) => {
        const res = await axiosClient.get(`/products/${id}`);
        return res.data;
    },

    getProductBySlug: async (slug) => {
        const res = await axiosClient.get(`/products/slug/${slug}`);
        return res.data;
    },

    getRecommendations: async (id, topN = 15) => {
        const res = await axiosClient.get(`/products/${id}/recommendations`, { params: { top_n: topN } });
        return res.data;
    },
};

export default ProductService;
