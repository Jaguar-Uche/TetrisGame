// src/utils/axiosInstance.js
import axios from 'axios';

// Setting the base URL OF axios
const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
});

// You can add an interceptor to always grab the latest token directly
axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['token'] = token;
    }
    return config;
});

export default axiosInstance;