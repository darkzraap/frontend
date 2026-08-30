import axios from 'axios';

const API_URL = "http://127.0.0.1:8000/api";

// Konfigurasi Axios Global agar tidak perlu menulis header manual di setiap fungsi
const instance = axios.create({
    baseURL: API_URL,

});

// Interceptor untuk menyisipkan Token otomatis di setiap request
instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('user_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authService = {
    login: async (email, password) => {
        // Gunakan instance yang sudah kita buat di atas
        const response = await instance.post(`/login`, { email, password });
        
        if (response.data.access_token) {
            localStorage.setItem('user_token', response.data.access_token);
            localStorage.setItem('user_data', JSON.stringify(response.data.user));
            localStorage.setItem('user_roles', JSON.stringify(response.data.roles));
        }
        return response.data;
    },

    register: async (formData) => {
        return await instance.post(`/register`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },

    logout: async () => {
        try {
            await instance.post(`/logout`);
        } finally {
            // Hapus storage tetap dilakukan meskipun request ke server gagal
            localStorage.removeItem('user_token');
            localStorage.removeItem('user_data');
            localStorage.removeItem('user_roles');
            window.location.href = '/login';
        }
    }
};

export default instance; // Export instance untuk digunakan di page lain (Aow, Spk, dll)