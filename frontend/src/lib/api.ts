import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/stores/auth-store';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { refreshToken, updateToken, logout } = useAuthStore.getState();

        if (refreshToken) {
          const response = await axios.post('/api/v1/auth/refresh', {
            refreshToken,
          });

          const { accessToken } = response.data;
          updateToken(accessToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  },
);

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  logout: async (refreshToken?: string) => {
    await api.post('/auth/logout', { refreshToken });
  },
  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Documents API
export const documentsApi = {
  getAll: async (params?: Record<string, any>) => {
    const response = await api.get('/documents', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post('/documents', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await api.patch(`/documents/${id}`, data);
    return response.data;
  },
  submit: async (id: string) => {
    const response = await api.post(`/documents/${id}/submit`);
    return response.data;
  },
  paraf: async (id: string) => {
    const response = await api.post(`/documents/${id}/paraf`);
    return response.data;
  },
  sign: async (id: string) => {
    const response = await api.post(`/documents/${id}/sign`);
    return response.data;
  },
  assignNumber: async (id: string) => {
    const response = await api.post(`/documents/${id}/number`);
    return response.data;
  },
  archive: async (id: string) => {
    const response = await api.post(`/documents/${id}/archive`);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  },
  getStatistics: async () => {
    const response = await api.get('/documents/statistics');
    return response.data;
  },
};

// Dispositions API
export const dispositionsApi = {
  getMy: async (status?: string) => {
    const response = await api.get('/dispositions/my', { params: { status } });
    return response.data;
  },
  getByDocument: async (documentId: string) => {
    const response = await api.get(`/dispositions/document/${documentId}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post('/dispositions', data);
    return response.data;
  },
  markAsRead: async (id: string) => {
    const response = await api.patch(`/dispositions/${id}/read`);
    return response.data;
  },
  process: async (id: string) => {
    const response = await api.patch(`/dispositions/${id}/process`);
    return response.data;
  },
  complete: async (id: string, catatan?: string) => {
    const response = await api.patch(`/dispositions/${id}/complete`, { catatan });
    return response.data;
  },
  forward: async (id: string, data: any) => {
    const response = await api.post(`/dispositions/${id}/forward`, data);
    return response.data;
  },
  getTemplates: async () => {
    const response = await api.get('/dispositions/templates');
    return response.data;
  },
  getStatistics: async () => {
    const response = await api.get('/dispositions/statistics');
    return response.data;
  },
};

// Organizations API
export const organizationsApi = {
  getAll: async (params?: Record<string, any>) => {
    const response = await api.get('/organizations', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/organizations/${id}`);
    return response.data;
  },
  getHierarchy: async () => {
    const response = await api.get('/organizations/hierarchy');
    return response.data;
  },
};

// Classifications API
export const classificationsApi = {
  getAll: async (params?: Record<string, any>) => {
    const response = await api.get('/classifications', { params });
    return response.data;
  },
  getHierarchy: async () => {
    const response = await api.get('/classifications/hierarchy');
    return response.data;
  },
  search: async (query: string) => {
    const response = await api.get('/classifications/search', { params: { q: query } });
    return response.data;
  },
};

// Users API
export const usersApi = {
  getAll: async (params?: Record<string, any>) => {
    const response = await api.get('/users', { params });
    return response.data;
  },
  getByOrganization: async (organizationId: string) => {
    const response = await api.get(`/users/organization/${organizationId}`);
    return response.data;
  },
};

export default api;
