import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token and region header to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const region = localStorage.getItem('region') || 'cn';
    config.headers['X-Region'] = region;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (email: string, password: string, name?: string) => {
    const response = await api.post('/api/auth/register', { email, password, name });
    return response.data;
  },
  login: async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },
};

// PRD API
export const prdAPI = {
  generate: async (data: {
    product_name: string;
    product_idea: string;
    target_audience?: string;
    problem?: string;
  }) => {
    const response = await api.post('/api/prd/generate', data);
    return response.data;
  },
  list: async () => {
    const response = await api.get('/api/prd/');
    return response.data;
  },
  get: async (id: number) => {
    const response = await api.get(`/api/prd/${id}`);
    return response.data;
  },
  rate: async (id: number, rating: number) => {
    const response = await api.post(`/api/prd/${id}/rate`, null, {
      params: { rating },
    });
    return response.data;
  },
};

// Feedback API
export const feedbackAPI = {
  analyze: async (data: {
    product_name: string;
    feedback_data: string;
    feedback_source?: string;
  }) => {
    const response = await api.post('/api/feedback/analyze', data);
    return response.data;
  },
  list: async () => {
    const response = await api.get('/api/feedback/');
    return response.data;
  },
  get: async (id: number) => {
    const response = await api.get(`/api/feedback/${id}`);
    return response.data;
  },
};

// User Research API
export const researchAPI = {
  generate: async (data: {
    product_name: string;
    product_idea: string;
    target_audience?: string;
    research_focus?: string;
  }) => {
    const response = await api.post('/api/research/generate', data);
    return response.data;
  },
  list: async () => {
    const response = await api.get('/api/research/');
    return response.data;
  },
  get: async (id: number) => {
    const response = await api.get(`/api/research/${id}`);
    return response.data;
  },
};

// Roadmap API
export const roadmapAPI = {
  generate: async (data: {
    product_name: string;
    product_description: string;
    current_state?: string;
    goals?: string;
    constraints?: string;
    timeframe?: string;
  }) => {
    const response = await api.post('/api/roadmap/generate', data);
    return response.data;
  },
  list: async () => {
    const response = await api.get('/api/roadmap/');
    return response.data;
  },
  get: async (id: number) => {
    const response = await api.get(`/api/roadmap/${id}`);
    return response.data;
  },
};

// Projects API
export const projectsAPI = {
  create: async (data: { name: string; idea: string; description?: string }) => {
    const r = await api.post('/api/projects/', data);
    return r.data;
  },
  list: async () => {
    const r = await api.get('/api/projects/');
    return r.data;
  },
  get: async (id: number) => {
    const r = await api.get(`/api/projects/${id}`);
    return r.data;
  },
  generateStep: async (projectId: number, stepType: string) => {
    const r = await api.post(`/api/projects/${projectId}/steps/${stepType}/generate`);
    return r.data;
  },
  updateStep: async (projectId: number, stepType: string, userContent: string) => {
    const r = await api.put(`/api/projects/${projectId}/steps/${stepType}`, { user_content: userContent });
    return r.data;
  },
  delete: async (id: number) => {
    await api.delete(`/api/projects/${id}`);
  },
};

// Feature Prioritizer API
export const prioritizerAPI = {
  generate: async (data: { product_name: string; features: string; context?: string; goals?: string }) => {
    const response = await api.post('/api/prioritizer/generate', data);
    return response.data;
  },
  list: async () => { const r = await api.get('/api/prioritizer/'); return r.data; },
  get: async (id: number) => { const r = await api.get(`/api/prioritizer/${id}`); return r.data; },
};

// Sprint Planner API
export const sprintAPI = {
  generate: async (data: { product_name: string; features_to_build: string; team_size?: number; sprint_duration?: string; context?: string }) => {
    const response = await api.post('/api/sprint/generate', data);
    return response.data;
  },
  list: async () => { const r = await api.get('/api/sprint/'); return r.data; },
  get: async (id: number) => { const r = await api.get(`/api/sprint/${id}`); return r.data; },
};

// A/B Test API
export const abtestAPI = {
  generate: async (data: { product_name: string; hypothesis: string; metric_to_move: string; context?: string }) => {
    const response = await api.post('/api/abtest/generate', data);
    return response.data;
  },
  list: async () => { const r = await api.get('/api/abtest/'); return r.data; },
  get: async (id: number) => { const r = await api.get(`/api/abtest/${id}`); return r.data; },
};

// GTM Planner API
export const gtmAPI = {
  generate: async (data: { product_name: string; product_description: string; target_audience: string; launch_phase?: string; constraints?: string }) => {
    const response = await api.post('/api/gtm/generate', data);
    return response.data;
  },
  list: async () => { const r = await api.get('/api/gtm/'); return r.data; },
  get: async (id: number) => { const r = await api.get(`/api/gtm/${id}`); return r.data; },
};

// Market Sizing API
export const marketAPI = {
  generate: async (data: { product_name: string; product_idea: string; target_market: string; geography?: string }) => {
    const response = await api.post('/api/market/generate', data);
    return response.data;
  },
  list: async () => { const r = await api.get('/api/market/'); return r.data; },
  get: async (id: number) => { const r = await api.get(`/api/market/${id}`); return r.data; },
};

// Deep Analysis API
export const analysisAPI = {
  generate: async (data: { product_name: string; product_idea: string; target_audience?: string; problem?: string }) => {
    const response = await api.post('/api/analysis/generate', data);
    return response.data;
  },
  list: async () => { const r = await api.get('/api/analysis/'); return r.data; },
  get: async (id: number) => { const r = await api.get(`/api/analysis/${id}`); return r.data; },
};

export default api;
