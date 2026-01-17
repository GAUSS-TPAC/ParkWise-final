import axios from 'axios';

// Configuration de base pour toutes les requêtes
const api = axios.create({
  baseURL: 'http://localhost:8085/api',  // Ton backend Spring Boot sur port 8085
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Rediriger vers login si non authentifié
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;