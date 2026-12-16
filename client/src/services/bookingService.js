import { api } from './api'

export const bookingService = {
  create: (data) => api.post('/bookings', data),
  myBookings: () => api.get('/bookings/my-bookings'),
  submitPayment: (bookingId, upiTransactionId) =>
    api.post(`/bookings/${bookingId}/submit-payment`, { upiTransactionId }),
  cancel: (bookingId) => api.patch(`/bookings/${bookingId}/cancel`),
  verifyTicket: (bookingId) => api.post('/bookings/verify-ticket', { bookingId }),
  adminList: (params = {}) => api.get('/bookings/admin/all', { params }),
}
