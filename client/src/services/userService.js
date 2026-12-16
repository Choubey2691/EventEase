
import { api } from './api'

export const userService = {
  profile: () => api.get('/users/profile'),

  adminList: (params = {}) =>
    api.get('/users/admin/all', { params }),

  updateStatus: (userId, isActive) =>
    api.patch(`/users/admin/${userId}/status`, { isActive }),

  // Submit organizer request
  requestOrganizer: (message) =>
    api.post('/users/organizer-request', { message }),
}
