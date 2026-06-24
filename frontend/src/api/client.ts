import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5134/api' // Updated to match your terminal port
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default API;