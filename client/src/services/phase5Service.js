import api from './api'

export const monitoringService = {
  list: () => api.get('/monitoring'),
  get: (resourceId) => api.get(`/monitoring/${resourceId}`),
  history: (resourceId, params = {}) => api.get(`/monitoring/${resourceId}/history`, { params }),
}

export const incidentService = {
  list: (params = {}) => api.get('/incidents', { params }),
  get: (id) => api.get(`/incidents/${id}`),
  create: (payload) => api.post('/incidents', payload),
  update: (id, payload) => api.put(`/incidents/${id}`, payload),
  updateStatus: (id, status) => api.patch(`/incidents/${id}/status`, { status }),
  assign: (id, assignedTo) => api.patch(`/incidents/${id}/assign`, { assignedTo }),
}

export const alertService = {
  list: (params = {}) => api.get('/alerts', { params }),
  markRead: (id) => api.patch(`/alerts/${id}/read`),
  markAllRead: () => api.patch('/alerts/read-all'),
}

export const adminService = {
  dashboard: () => api.get('/admin/dashboard'),
  users: (params = {}) => api.get('/admin/users', { params }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  updateRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  updateStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),
}

export const activityService = {
  list: (params = {}) => api.get('/activity', { params }),
  get: (id) => api.get(`/activity/${id}`),
}
