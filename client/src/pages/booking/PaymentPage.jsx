import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { bookingService } from '../../services/bookingService'
import { getErrorMessage } from '../../services/api'
import { formatCurrency } from '../../components/EventCard'

export default function PaymentPage() {
  const { bookingId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(location.state?.booking || null)
  const [utr, setUtr] = useState('')
  const [submitted, setSubmitted] = useState(
    location.state?.booking?.paymentSubmissionStatus === 'pending',
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const event = location.state?.event

  useEffect(() => {
    if (!booking) {
      bookingService.myBookings().then(({ data }) => {
        const found = (data.bookings || []).find((item) => item.bookingId === bookingId)
        if (found) setBooking(found)
      }).catch(() => {})
    }
  }, [booking, bookingId])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const normalized = utr.trim().toUpperCase()
    if (!/^[A-Z0-9]{8,30}$/.test(normalized)) {
      setError('Enter a valid UPI transaction ID containing 8-30 letters or digits.')
      return
    }
    setLoading(true)
    try {
      const { data } = await bookingService.submitPayment(bookingId, normalized)
      setBooking((current) => ({ ...current, ...data.booking }))
      setSubmitted(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (!booking) return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="text-2xl font-bold">Payment booking not found</h1><Link className="mt-4 inline-block text-violet-700 font-bold" to="/dashboard/bookings">View my bookings</Link></div>

  if (booking.bookingStatus === 'confirmed' || booking.paymentStatus === 'paid') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto text-emerald-600" size={64} />
        <h1 className="mt-5 text-3xl font-black text-slate-950">Booking confirmed</h1>
        <p className="mt-3 text-slate-500">Your payment has been approved. Your QR ticket is available in booking details.</p>
        <Link to="/dashboard/bookings" className="mt-6 inline-block rounded-xl bg-violet-700 px-6 py-3 font-bold text-white">View My Tickets</Link>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ShieldCheck className="mx-auto text-violet-700" size={64} />
        <h1 className="mt-5 text-3xl font-black text-slate-950">Payment submitted successfully</h1>
        <p className="mt-3 text-slate-500">Waiting for admin verification. This booking will remain pending until an administrator confirms the actual PhonePe payment.</p>
        <button onClick={() => navigate('/dashboard/bookings')} className="mt-6 rounded-xl bg-violet-700 px-6 py-3 font-bold text-white">View My Bookings</button>
      </div>
    )
  }

  return (
    <div className="bg-slate-50 min-h-[70vh]">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-black text-slate-950">Complete payment</h1>
        <div className="mt-7 grid gap-6 md:grid-cols-[1fr_340px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold">Booking summary</h2>
            <div className="mt-5 space-y-3 text-sm"><div className="flex justify-between gap-4"><span className="text-slate-500">Event</span><strong className="text-right">{event?.title || 'Event booking'}</strong></div><div className="flex justify-between"><span className="text-slate-500">Booking ID</span><strong>{bookingId}</strong></div><div className="flex justify-between"><span className="text-slate-500">Tickets</span><strong>{booking.ticketQuantity}</strong></div><div className="flex justify-between border-t border-slate-100 pt-3 text-base"><span className="font-bold">Total amount</span><strong className="text-violet-700">{formatCurrency(booking.totalAmount)}</strong></div></div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold">Pay with PhonePe UPI</h2>
            <img src="/phonepe-qr.png" alt="PhonePe payment QR" className="mx-auto mt-4 h-56 w-56 rounded-xl border border-slate-200 object-contain p-2" />
            <p className="mt-3 text-center text-xs leading-5 text-slate-500">Scan this QR in your UPI app, pay the exact total, and enter the UTR below.</p>
            <form onSubmit={submit} className="mt-5">
              <label className="text-sm font-bold text-slate-700">UPI transaction ID / UTR</label>
              <input value={utr} onChange={(e) => setUtr(e.target.value)} placeholder="Example: 123456789012" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 uppercase outline-none focus:border-violet-500" />
              {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button disabled={loading} className="mt-4 w-full rounded-xl bg-violet-700 py-3 font-bold text-white disabled:opacity-60">{loading ? 'Submitting...' : 'Submit Payment'}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
