
import { api } from './api'

export const adminService = {
  dashboard: () => api.get('/admin/dashboard-stats'),

  pendingPayments: () =>
    api.get('/admin/payments/pending'),

  approvePayment: (bookingId, note = '') =>
    api.patch(`/admin/payments/${bookingId}/approve`, { note }),

  rejectPayment: (bookingId, note = '') =>
    api.patch(`/admin/payments/${bookingId}/reject`, { note }),

  // Get pending organizer requests
  pendingOrganizers: () =>
    api.get('/admin/organizers/pending'),

  // Approve organizer
  approveOrganizer: (userId) =>
    api.patch(`/admin/organizers/${userId}/approve`),

  // Reject organizer
  rejectOrganizer: (userId) =>
    api.patch(`/admin/organizers/${userId}/reject`),
}
