import axios from 'axios';
import { Capacitor } from '@capacitor/core';

const isNativeAndroid =
    typeof window !== 'undefined' &&
    (Capacitor.isNativePlatform() || (/Android/i.test(navigator.userAgent) && !import.meta.env.DEV));

const apiBaseUrl =
    import.meta.env.VITE_API_URL ||
    (isNativeAndroid ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api');

const api = axios.create({
    baseURL: apiBaseUrl,
    withCredentials: true,
    timeout: 15000,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        return Promise.reject(error.response?.data || error);
    }
);

export default api;
