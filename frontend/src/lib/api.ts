import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  requestPasswordReset: (email: string) => api.post('/auth/request-password-reset', { email }),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data: any) => api.patch('/user/profile', data),
  changePassword: (data: any) => api.post('/user/change-password', data),
  completeOnboarding: () => api.post('/user/complete-onboarding'),
  deleteAccount: (password: string) => api.delete('/user/account', { data: { password } }),
};

// Transaction API
export const transactionAPI = {
  getAll: (params?: any) => api.get('/transactions', { params }),
  getOne: (id: number) => api.get(`/transactions/${id}`),
  create: (data: any) => api.post('/transactions', data),
  update: (id: number, data: any) => api.patch(`/transactions/${id}`, data),
  delete: (id: number) => api.delete(`/transactions/${id}`),
  getStats: (params?: any) => api.get('/transactions/stats', { params }),
};

// Budget API
export const budgetAPI = {
  getAll: (params?: any) => api.get('/budgets', { params }),
  getOne: (id: number) => api.get(`/budgets/${id}`),
  create: (data: any) => api.post('/budgets', data),
  update: (id: number, data: any) => api.patch(`/budgets/${id}`, data),
  delete: (id: number) => api.delete(`/budgets/${id}`),
  getSummary: (params: { month: number; year: number }) => api.get('/budgets/summary', { params }),
};

// Goal API
export const goalAPI = {
  getAll: (params?: any) => api.get('/goals', { params }),
  getOne: (id: number) => api.get(`/goals/${id}`),
  create: (data: any) => api.post('/goals', data),
  update: (id: number, data: any) => api.patch(`/goals/${id}`, data),
  delete: (id: number) => api.delete(`/goals/${id}`),
  addContribution: (id: number, data: any) => api.post(`/goals/${id}/contributions`, data),
  getContributions: (id: number) => api.get(`/goals/${id}/contributions`),
};

// Bill API
export const billAPI = {
  getAll: (params?: any) => api.get('/bills', { params }),
  getOne: (id: number) => api.get(`/bills/${id}`),
  create: (data: any) => api.post('/bills', data),
  update: (id: number, data: any) => api.patch(`/bills/${id}`, data),
  delete: (id: number) => api.delete(`/bills/${id}`),
  markAsPaid: (id: number, data?: any) => api.post(`/bills/${id}/pay`, data),
  getUpcoming: (params?: any) => api.get('/bills/upcoming', { params }),
};

// Dashboard API
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
  getMonthlyReport: (params: { month: number; year: number }) =>
    api.get('/dashboard/monthly-report', { params }),
  getYearlyReport: (params: { year: number }) =>
    api.get('/dashboard/yearly-report', { params }),
};

// Category API
export const categoryAPI = {
  getAll: (params?: any) => api.get('/categories', { params }),
  create: (data: any) => api.post('/categories', data),
  update: (id: number, data: any) => api.patch(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};
