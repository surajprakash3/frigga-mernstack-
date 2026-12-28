import api from './api'

export const resourceService = {
  list: (params = {}) => api.get('/resources', { params }),
  get: (id) => api.get(`/resources/${id}`),
  create: (payload) => api.post('/resources', payload),
  update: (id, payload) => api.put(`/resources/${id}`, payload),
  remove: (id) => api.delete(`/resources/${id}`),
}
