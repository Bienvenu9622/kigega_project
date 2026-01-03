import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Stockage du token CSRF
let csrfToken: string | null = null;

// Intercepteur pour ajouter le token d'authentification et CSRF
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Ajouter le token CSRF pour les requêtes qui modifient les données
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(config.method?.toUpperCase() || '')) {
      // Si on n'a pas de token CSRF, essayer d'en récupérer un
      if (!csrfToken) {
        try {
          // Faire une requête GET pour obtenir un token CSRF
          const response = await axios.get(`${API_BASE_URL}/expenses`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          const newToken = response.headers['x-csrf-token'];
          if (newToken) {
            csrfToken = newToken;
          }
        } catch (error) {
          console.warn('Impossible de récupérer le token CSRF:', error);
        }
      }
      
      if (csrfToken) {
        config.headers['X-CSRF-Token'] = csrfToken;
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs et récupérer le token CSRF
api.interceptors.response.use(
  (response) => {
    // Récupérer le token CSRF depuis les headers de réponse
    const newCsrfToken = response.headers['x-csrf-token'];
    if (newCsrfToken) {
      csrfToken = newCsrfToken;
    }
    return response;
  },
  async (error) => {
    // Log détaillé de toutes les erreurs pour le débogage
    if (error.response) {
      console.error('[API] Erreur HTTP:', {
        status: error.response.status,
        statusText: error.response.statusText,
        url: error.config?.url,
        method: error.config?.method,
        data: error.response.data,
        headers: error.response.headers
      });
    }
    
    // Gérer l'erreur CSRF (403) - récupérer un nouveau token et réessayer
    if (error.response?.status === 403 && (
      error.response?.data?.error?.message?.includes('CSRF') ||
      error.response?.data?.error?.details?.includes('CSRF')
    )) {
      console.warn('[API] ⚠️ Erreur CSRF détectée, tentative de récupération du token...');
      // Réinitialiser le token CSRF et réessayer une fois
      csrfToken = null;
      const originalRequest = error.config;
      
      if (!originalRequest._retry) {
        originalRequest._retry = true;
        
        try {
          // Récupérer un nouveau token CSRF
          const token = localStorage.getItem('auth_token');
          const response = await axios.get(`${API_BASE_URL}/expenses`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          const newToken = response.headers['x-csrf-token'];
          if (newToken) {
            csrfToken = newToken;
            originalRequest.headers['X-CSRF-Token'] = newToken;
            return api(originalRequest);
          }
        } catch (retryError) {
          console.error('Erreur lors de la récupération du token CSRF:', retryError);
        }
      }
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    // Gérer l'erreur 429 (Too Many Requests)
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers['retry-after'];
      const message = retryAfter 
        ? `Trop de requêtes. Veuillez réessayer dans ${retryAfter} secondes.`
        : 'Trop de requêtes. Veuillez réessayer dans quelques instants.';
      console.warn(message);
      // Optionnel : afficher une notification à l'utilisateur
    }
    // Log des erreurs pour le débogage
    if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
      console.error('Erreur de connexion au serveur. Vérifiez que le backend est démarré sur http://localhost:3000');
    }
    return Promise.reject(error);
  }
);

export default api;

