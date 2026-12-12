import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const TOKEN_STORAGE_KEY = 'cloudpulse_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every outgoing request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize API and network errors into a consistent shape
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;
    const serverPayload = error.response?.data;

    let normalizedMessage = 'Unable to reach CloudPulse API. Check your connection.';
    if (serverPayload?.error) {
      normalizedMessage = serverPayload.error;
    } else if (error.message) {
      normalizedMessage = error.message;
    }

    if (status === 401 && !error.config?.url?.includes('/auth/')) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('cloudpulse:unauthorized'));
    }

    const normalizedError = new Error(normalizedMessage);
    normalizedError.status = status;
    normalizedError.details = serverPayload?.details || [];
    normalizedError.isNetworkError = !error.response;
    return Promise.reject(normalizedError);
  }
);

export const authAPI = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  demoLogin: () => api.post('/auth/demo').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
};

export const incidentAPI = {
  list: (params) => api.get('/incidents', { params }).then((r) => r.data),
  getById: (id) => api.get(`/incidents/${id}`).then((r) => r.data),
  create: (payload) => api.post('/incidents', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/incidents/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/incidents/${id}`).then((r) => r.data),
  addNote: (id, message) => api.post(`/incidents/${id}/notes`, { message }).then((r) => r.data),
};

export const analyticsAPI = {
  summary: () => api.get('/analytics/summary').then((r) => r.data),
};

export default api;
