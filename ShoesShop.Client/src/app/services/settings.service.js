import axiosClient from './axiosClient';

const SettingsService = {
    getShopSettings: () => axiosClient.get('/settings').then(res => res.data),
};

export default SettingsService;
