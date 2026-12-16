import { useCallback, useEffect, useState } from 'react'
import { adminService } from '../../services/adminService'
import { getErrorMessage } from '../../services/api'
import { formatCurrency, formatDate } from '../../components/EventCard'
import EmptyState from '../../components/EmptyState'
import Loading from '../../components/Loading'

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeBookingId, setActiveBookingId] = useState('')

  const loadPayments = useCallback(async () => {
    setError('')
    try {
      const { data } = await adminService.pendingPayments()
      setPayments(data.bookings || [])
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to load pending payments'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    Promise.resolve().then(loadPayments)
  }, [loadPayments])

  const reviewPayment = async (booking, action) => {
    const isApproval = action === 'approve'
    const confirmation = isApproval
      ? `Verify booking ${booking.bookingId} in PhonePe transaction history before approving. Has the UTR and amount been confirmed?`
      : `Reject the submitted payment for booking ${booking.bookingId}?`

    if (!window.confirm(confirmation)) return

    let note = ''
    if (!isApproval) {
      const enteredNote = window.prompt('Reason for rejection (optional):', 'Payment could not be verified')
      if (enteredNote === null) return
      note = enteredNote
    }

    setActiveBookingId(booking.bookingId)
    setError('')
    try {
      if (isApproval) {
        await adminService.approvePayment(booking.bookingId)
      } else {
        await adminService.rejectPayment(booking.bookingId, note)
      }
      await loadPayments()
    } catch (requestError) {
      setError(getErrorMessage(requestError, `Unable to ${action} payment`))
    } finally {
      setActiveBookingId('')
    }
  }

  if (loading) return <Loading label="Loading pending payments..." />

  return (
    <section>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-violet-700">Payment review</p>
          <h1 className="mt-1 text-2xl font-black text-slate-950">Pending Payments</h1>
          <p className="mt-2 text-sm text-slate-500">
            Verify each transaction in PhonePe before approving. Payments are never approved automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={loadPayments}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {payments.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No pending payments" description="There are no submitted payments awaiting review." />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Booking ID</th>
                  <th className="px-5 py-4">Event</th>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">UTR</th>
                  <th className="px-5 py-4">Submitted</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => {
                  const isProcessing = activeBookingId === payment.bookingId
                  return (
                    <tr key={payment._id} className="border-t border-slate-100 align-top">
                      <td className="px-5 py-4 font-bold text-slate-900">{payment.bookingId}</td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">{payment.event?.title || 'Event unavailable'}</p>
                        <p className="mt-1 text-xs text-slate-500">{payment.event?.city || ''}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">{payment.user?.fullName || 'User unavailable'}</p>
                        <p className="mt-1 text-xs text-slate-500">{payment.user?.email || ''}</p>
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-900">{formatCurrency(payment.totalAmount)}</td>
                      <td className="px-5 py-4 font-mono text-slate-700">{payment.upiTransactionId || '—'}</td>
                      <td className="px-5 py-4 text-slate-600">
                        {payment.paymentSubmittedAt ? formatDate(payment.paymentSubmittedAt) : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={Boolean(activeBookingId)}
                            onClick={() => reviewPayment(payment, 'approve')}
                            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-50"
                          >
                            {isProcessing ? 'Saving...' : 'Approve'}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(activeBookingId)}
                            onClick={() => reviewPayment(payment, 'reject')}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
