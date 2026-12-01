import axios from 'axios';

// Axios ini untuk hubungin react sama laravel
const api = axios.create({
  baseURL: 'http://localhost:8000/api', // request nanti bakal diawali sama url ini
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json', // Ngasih tau laravel kalau react cuma nerima format JSON jadi diubah dulu ke JSON sebelum masuk react
  },
});

// Untuk pengaman sebelum masuk laravel
api.interceptors.request.use(
  (config) => {
    // Ambil token login yang disimpan di browser
    const token = localStorage.getItem('token');
    
    // Ini untuk ngecek token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;