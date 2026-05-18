import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  getMe: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
};

export const listAPI = {
  getAll: () => apiClient.get('/api/lists'),
  create: (name: string) => apiClient.post('/api/lists', { name }),
  update: (id: string, name: string) => apiClient.patch(`/api/lists/${id}`, { name }),
  delete: (id: string) => apiClient.delete(`/api/lists/${id}`),
};

export const taskAPI = {
  getByList: (listId: string, params?: any) =>
    apiClient.get(`/api/lists/${listId}/tasks`, { params }),
  create: (listId: string, data: any) => apiClient.post(`/api/lists/${listId}/tasks`, data),
  update: (id: string, data: any) => apiClient.patch(`/api/tasks/${id}`, data),
  delete: (id: string) => apiClient.delete(`/api/tasks/${id}`),
};
