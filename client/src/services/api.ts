import axios from 'axios';
import type {
  User, CatalogItem, Estimate, WizardData, Analytics,
  ValidationResult, EstimateVersion, PriceHistory,
  ImportValidationResult, MonthlyData, TopItem, EstimatorPerformance,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Auth interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mecciva_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('mecciva_token');
      localStorage.removeItem('mecciva_user');
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ token: string; user: User }>('/auth/login', { email, password }),
  me: () => api.get<User>('/auth/me'),
};

// Catalog
export const catalogApi = {
  list: (params?: { category?: string; search?: string; includeInactive?: boolean }) =>
    api.get<CatalogItem[]>('/catalog', { params }),
  create: (data: Partial<CatalogItem>) => api.post<CatalogItem>('/catalog', data),
  update: (id: string, data: Partial<CatalogItem>) => api.put<CatalogItem>(`/catalog/${id}`, data),
  delete: (id: string) => api.delete(`/catalog/${id}`),
  import: (items: Partial<CatalogItem>[]) => api.post('/catalog/import', { items }),
  getTemplate: () => '/api/catalog/template',
  exportCatalog: (category?: string) => api.get('/catalog/export', { params: { category }, responseType: 'blob' as any }),
  importValidate: (items: any[]) => api.post<ImportValidationResult>('/catalog/import', { items }),
  importConfirm: (data: { newItems: any[]; duplicateActions: any[] }) => api.post('/catalog/import/confirm', data),
  bulkPriceUpdate: (itemIds: string[], percentChange: number) => api.post('/catalog/bulk-price-update', { itemIds, percentChange }),
  getPriceHistory: (id: string) => api.get<PriceHistory[]>(`/catalog/${id}/price-history`),
};

// Estimates
export const estimateApi = {
  list: () => api.get<Estimate[]>('/estimates'),
  get: (id: string) => api.get<Estimate>(`/estimates/${id}`),
  create: (data: any) => api.post<Estimate>('/estimates', data),
  update: (id: string, data: any) => api.put<Estimate>(`/estimates/${id}`, data),
  updateStatus: (id: string, status: string) => api.patch(`/estimates/${id}/status`, { status }),
  getExcelUrl: (id: string) => `/api/estimates/${id}/excel`,
  getByToken: (token: string) => api.get<Estimate>(`/estimates/share/${token}`),
  getExcelByToken: (token: string) => `/api/estimates/share/${token}/excel`,
  getPDF: (id: string) => `/api/estimates/${id}/pdf`,
  getPDFByToken: (token: string) => `/api/estimates/share/${token}/pdf`,
  sendEmail: (id: string, data: { to: string; cc?: string; senderName?: string }) =>
    api.post(`/estimates/${id}/email`, data),
  validate: (id: string) => api.post<ValidationResult>(`/estimates/${id}/validate`),
  clone: (id: string) => api.post<Estimate>(`/estimates/${id}/clone`),
  getVersions: (id: string) => api.get<EstimateVersion[]>(`/estimates/${id}/versions`),
  bulkExport: (ids: string[]) => api.post('/estimates/bulk-export', { ids }, { responseType: 'blob' }),
  approveByToken: (token: string) => api.post(`/estimates/share/${token}/approve`),
  rejectByToken: (token: string, reason?: string) => api.post(`/estimates/share/${token}/reject`, { reason }),
};

// Wizard
export const wizardApi = {
  generate: (data: WizardData) => api.post<Estimate>('/wizard/generate', data),
};

// Users
export const userApi = {
  list: () => api.get<User[]>('/users'),
  create: (data: any) => api.post<User>('/users', data),
  update: (id: string, data: any) => api.put<User>(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
};

// Analytics (enhanced)
export const analyticsApi = {
  get: () => api.get<Analytics>('/analytics'),
  quotesByMonth: () => api.get<MonthlyData[]>('/analytics/quotes-by-month'),
  quotesByStatus: () => api.get('/analytics/quotes-by-status'),
  topItems: () => api.get<TopItem[]>('/analytics/top-items'),
  estimatorPerformance: () => api.get<EstimatorPerformance[]>('/analytics/estimator-performance'),
};

// Activity Log
export const activityApi = {
  list: (params?: { page?: number; limit?: number; action?: string }) =>
    api.get('/activity-log', { params }),
};

// Systems
export const systemsApi = {
  list: () => api.get('/systems'),
  get: (code: string) => api.get(`/systems/${code}`),
  match: (width: string, depth: string) => api.get('/systems/match/dimensions', { params: { width, depth } }),
  generateItems: (systemCode: string, detailQuantities: Record<string, number>) =>
    api.post('/systems/generate-items', { systemCode, detailQuantities }),
};

// OCR
export const ocrApi = {
  analyze: (images: { data: string; mediaType: string }[]) =>
    api.post('/ocr/analyze', { images }),
  toEstimate: (ocrData: any, contactName?: string, contactEmail?: string) =>
    api.post('/ocr/to-estimate', { ocrData, contactName, contactEmail }),
};

export default api;
