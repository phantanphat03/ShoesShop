import axios from 'axios';

let accessToken = null;

const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

export const setAccessToken = (token) => {
    accessToken = token;
    if (token) {
        axiosClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete axiosClient.defaults.headers.common['Authorization'];
    }
};

export const clearAccessToken = () => {
    accessToken = null;
    delete axiosClient.defaults.headers.common['Authorization'];
};

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

axiosClient.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
    (response) => response.data,
    async (error) => {
        const originalRequest = error.config;

        const isRefreshEndpoint = originalRequest.url?.includes('/auth/refresh');
        if (error.response?.status === 401 && !originalRequest._retry && !isRefreshEndpoint) {

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return axiosClient(originalRequest);
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const res = await axios.post(
                    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'}/auth/refresh`,
                    {},
                    { withCredentials: true }
                );

                const token = res.data?.data?.accessToken || res.data?.accessToken;
                setAccessToken(token);
                processQueue(null, token);
                return axiosClient(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                clearAccessToken();
                axios.post(
                    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'}/auth/logout`,
                    {},
                    { withCredentials: true }
                ).catch(() => {});

                const refreshUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'}/auth/refresh`;
                if (originalRequest.url !== refreshUrl && originalRequest.url !== '/auth/refresh') {
                    if (window.location.pathname !== '/login') {
                        window.location.href = '/login';
                    }
                }

                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default axiosClient;
