import axios from 'axios';
import type {
  Project, CallSheet, Scene, ShootLog, Footage, Expense, Notification
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    console.error('[API Error]', err.response?.data || err.message);
    return Promise.reject(err);
  }
);

export const projectApi = {
  list: (params?: Record<string, any>) => api.get<any, Project[]>('/projects', { params }),
  get: (id: string) => api.get<any, Project>(`/projects/${id}`),
  dashboard: (id: string) => api.get<any, any>(`/projects/${id}/dashboard`),
  create: (data: Partial<Project>) => api.post<any, Project>('/projects', data),
  update: (id: string, data: Partial<Project>) => api.put<any, Project>(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`)
};

export const callSheetApi = {
  list: (params?: Record<string, any>) => api.get<any, CallSheet[]>('/call-sheets', { params }),
  get: (id: string) => api.get<any, CallSheet>(`/call-sheets/${id}`),
  create: (data: Partial<CallSheet>) => api.post<any, CallSheet>('/call-sheets', data),
  update: (id: string, data: Partial<CallSheet>) => api.put<any, CallSheet>(`/call-sheets/${id}`, data),
  delete: (id: string) => api.delete(`/call-sheets/${id}`),
  publish: (id: string) => api.post<any, CallSheet>(`/call-sheets/${id}/publish`)
};

export const sceneApi = {
  list: (params?: Record<string, any>) => api.get<any, Scene[]>('/scenes', { params }),
  get: (id: string) => api.get<any, Scene>(`/scenes/${id}`),
  create: (data: Partial<Scene>) => api.post<any, Scene>('/scenes', data),
  update: (id: string, data: Partial<Scene>) => api.put<any, Scene>(`/scenes/${id}`, data),
  delete: (id: string) => api.delete(`/scenes/${id}`),
  updateStatus: (id: string, status: string) =>
    api.patch<any, Scene>(`/scenes/${id}/status`, { status })
};

export const shootLogApi = {
  list: (params?: Record<string, any>) => api.get<any, ShootLog[]>('/shoot-logs', { params }),
  get: (id: string) => api.get<any, ShootLog>(`/shoot-logs/${id}`),
  create: (data: Partial<ShootLog>) => api.post<any, ShootLog>('/shoot-logs', data),
  update: (id: string, data: Partial<ShootLog>) => api.put<any, ShootLog>(`/shoot-logs/${id}`, data),
  delete: (id: string) => api.delete(`/shoot-logs/${id}`),
  addTake: (id: string, data: any) => api.post<any, ShootLog>(`/shoot-logs/${id}/takes`, data),
  updateTake: (id: string, takeIndex: number, data: any) =>
    api.patch<any, ShootLog>(`/shoot-logs/${id}/takes`, { takeIndex, ...data }),
  setBestTake: (id: string, takeNumber: number) =>
    api.patch<any, ShootLog>(`/shoot-logs/${id}/best-take`, { takeNumber }),
  updateProgress: (id: string, progress: string, delayReason?: string, delayDuration?: number) =>
    api.patch<any, ShootLog>(`/shoot-logs/${id}/progress`, { progress, delayReason, delayDuration })
};

export const footageApi = {
  list: (params?: Record<string, any>) => api.get<any, Footage[]>('/footage', { params }),
  get: (id: string) => api.get<any, Footage>(`/footage/${id}`),
  create: (data: Partial<Footage>) => api.post<any, Footage>('/footage', data),
  update: (id: string, data: Partial<Footage>) => api.put<any, Footage>(`/footage/${id}`, data),
  delete: (id: string) => api.delete(`/footage/${id}`),
  addReview: (id: string, data: any) =>
    api.post<any, Footage>(`/footage/${id}/reviews`, data),
  updateStatus: (id: string, status: string) =>
    api.patch<any, Footage>(`/footage/${id}/status`, { status })
};

export const expenseApi = {
  list: (params?: Record<string, any>) => api.get<any, Expense[]>('/expenses', { params }),
  get: (id: string) => api.get<any, Expense>(`/expenses/${id}`),
  summary: (params?: Record<string, any>) => api.get<any, any>('/expenses/summary', { params }),
  create: (data: Partial<Expense>) => api.post<any, Expense>('/expenses', data),
  update: (id: string, data: Partial<Expense>) => api.put<any, Expense>(`/expenses/${id}`, data),
  delete: (id: string) => api.delete(`/expenses/${id}`),
  approve: (id: string, approvedBy?: string) =>
    api.post<any, Expense>(`/expenses/${id}/approve`, { approvedBy }),
  reject: (id: string, rejectionReason: string, approvedBy?: string) =>
    api.post<any, Expense>(`/expenses/${id}/reject`, { rejectionReason, approvedBy }),
  pay: (id: string, paymentMethod?: string) =>
    api.post<any, Expense>(`/expenses/${id}/pay`, { paymentMethod })
};

export const notificationApi = {
  list: (params?: Record<string, any>) => api.get<any, Notification[]>('/notifications', { params }),
  get: (id: string) => api.get<any, Notification>(`/notifications/${id}`),
  create: (data: Partial<Notification>) => api.post<any, Notification>('/notifications', data),
  update: (id: string, data: Partial<Notification>) => api.put<any, Notification>(`/notifications/${id}`, data),
  delete: (id: string) => api.delete(`/notifications/${id}`),
  markRead: (id: string, recipientName: string) =>
    api.patch<any, Notification>(`/notifications/${id}/read`, { recipientName }),
  send: (id: string) => api.post<any, Notification>(`/notifications/${id}/send`)
};

export default api;
