import axios from 'axios';

/**
 * Axios instance configured to talk to the TechNest Express API.
 * Base URL uses the Vite proxy so CORS is handled cleanly in development.
 * In production build, set VITE_API_URL in the client's .env.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// ─── Request Interceptor ────────────────────────────────────────────────────
// Attach the JWT Bearer token from localStorage on every outgoing request.
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('technest_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ───────────────────────────────────────────────────
// On 401 responses, clear stored credentials and reload to trigger logout UI.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only clear if we were sending a token (avoid clearing on login failure)
      const token = localStorage.getItem('technest_token');
      if (token && error.config?.url !== '/auth/login' && error.config?.url !== '/auth/register') {
        localStorage.removeItem('technest_token');
        localStorage.removeItem('technest_user');
        // Dispatch a custom event so the Redux store can react
        window.dispatchEvent(new Event('auth:logout'));
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
};

// ─── Products API ────────────────────────────────────────────────────────────
export const productApi = {
  getAll: () => apiClient.get('/products'),
  getById: (id) => apiClient.get(`/products/${id}`),
  create: (data) => apiClient.post('/products', data),
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  remove: (id) => apiClient.delete(`/products/${id}`),
};

export default apiClient;
