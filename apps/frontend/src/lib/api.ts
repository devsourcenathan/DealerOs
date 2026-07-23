import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
    Accept: 'application/json',
  },
  withCredentials: true, // Pour Sanctum CSRF cookies
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // TODO: Gérer la déconnexion globale ou redirection vers /login
      console.error('Non autorisé (401). Redirection vers login requise.');
    }
    return Promise.reject(error);
  },
);

export default api;
