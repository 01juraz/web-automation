import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - add auth token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('fp_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle auth errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('fp_token');
      localStorage.removeItem('fp_user');
      window.location.href = '/auth/login';
    }
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

    // Prefer server-provided error details
    const data = error.response?.data;
    const message =
      data?.message ||
      (Array.isArray(data?.errors) ? data.errors.map((e: any) => e?.msg).filter(Boolean).join(', ') : null) ||
      // Axios "Network Error" / no response
      (!error.response ? `Не могу достучаться до API (${apiBase}). Запусти backend на 4000.` : null) ||
      'Request failed';

    return Promise.reject(new Error(message));
  }
);

// Auth endpoints
export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

// Workflow endpoints
export const workflowApi = {
  list: (params?: { page?: number; limit?: number }) =>
    api.get('/workflows', { params }),
  stats: () => api.get('/workflows/stats'),
  get: (id: string) => api.get(`/workflows/${id}`),
  create: (data: any) => api.post('/workflows', data),
  update: (id: string, data: any) => api.put(`/workflows/${id}`, data),
  delete: (id: string) => api.delete(`/workflows/${id}`),
};

// Execution endpoints
export const executionApi = {
  list: (params?: { page?: number; limit?: number }) =>
    api.get('/executions', { params }),
  get: (id: string) => api.get(`/executions/${id}`),
  run: (workflowId: string, data?: any) =>
    api.post(`/executions/run/${workflowId}`, data || {}),
};

// Integration endpoints
export const integrationApi = {
  list: () => api.get('/integrations'),
  connect: (type: string, config?: any) =>
    api.post('/integrations/connect', { type, config }),
  disconnect: (type: string) => api.delete(`/integrations/${type}`),
};

// Logs endpoints
export const logsApi = {
  list: (params?: { page?: number; limit?: number; level?: string }) =>
    api.get('/logs', { params }),
};

// AI endpoints
export const aiApi = {
  summarize: (text: string) => api.post('/ai/summarize', { text }),
  classify: (text: string, categories?: string[]) =>
    api.post('/ai/classify', { text, categories }),
  reply: (context: string, tone?: string) =>
    api.post('/ai/reply', { context, tone }),
  extract: (text: string) => api.post('/ai/extract', { text }),
};
