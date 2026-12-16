import { api } from './api'

export const eventService = {
  list: (params = {}) => api.get('/events', { params }),
  myEvents: () => api.get('/events/my-events'),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  publish: (id) => api.patch(`/events/${id}/publish`),
  cancel: (id) => api.delete(`/events/${id}`),
  adminList: (params = {}) => api.get('/events/admin/all', { params }),
}
