import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercept requests to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexusops_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
  register: async (name, email, password, role = 'operator') => {
    const res = await api.post('/auth/register', { name, email, password, role });
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  }
};

export const missionService = {
  getAll: async () => {
    const res = await api.get('/missions');
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/missions/${id}`);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/missions', data);
    return res.data;
  },
  launchScenario: async (scenarioId) => {
    const res = await api.post(`/missions/scenarios/${scenarioId}`);
    return res.data;
  },
  hitlAction: async (id, decision, comment) => {
    const res = await api.post(`/missions/${id}/hitl-action`, { decision, comment });
    return res.data;
  },
  getStreamUrl: (id) => {
    return `${API_BASE_URL}/api/missions/${id}/stream`;
  }
};

export const agentService = {
  getAll: async () => {
    const res = await api.get('/agents');
    return res.data;
  }
};

export const systemService = {
  getStats: async () => {
    const res = await api.get('/system/stats');
    return res.data;
  },
  getAuditLogs: async () => {
    const res = await api.get('/system/audit-logs');
    return res.data;
  },
  getMockData: async () => {
    const res = await api.get('/system/mock-data');
    return res.data;
  },
  resetMockData: async () => {
    const res = await api.post('/system/reset-mock-data');
    return res.data;
  }
};

export default api;
