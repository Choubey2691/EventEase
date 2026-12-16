
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Download, Ticket, User, Copy, CheckCircle } from 'lucide-react'
import { jsPDF } from 'jspdf'
import { bookingService } from '../../services/bookingService'
import { userService } from '../../services/userService'
import { formatCurrency, formatDate } from '../../components/EventCard'
import Loading from '../../components/Loading'
import EmptyState from '../../components/EmptyState'

const formatEventTime = (date) => {
  if (!date) return 'Time unavailable'

  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatPdfDate = (date) => {
  if (!date) return 'Date unavailable'

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export default function UserDashboard({ section = 'overview' }) {
  const [bookings, setBookings] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Organizer request states
  const [organizerMessage, setOrganizerMessage] = useState('')
  const [organizerSubmitting, setOrganizerSubmitting] = useState(false)
  const [organizerError, setOrganizerError] = useState('')
  const [organizerSuccess, setOrganizerSuccess] = useState('')
  const [copied, setCopied] = useState(false)

  // Load bookings and profile
  useEffect(() => {
    let active = true

    Promise.allSettled([
      bookingService.myBookings(),
      userService.profile(),
    ])
      .then(([bookingResult, profileResult]) => {
        if (!active) return

        if (bookingResult.status === 'fulfilled') {
          setBookings(bookingResult.value.data.bookings || [])
        }

        if (profileResult.status === 'fulfilled') {
          setProfile(profileResult.value.data.user)
        } else {
          console.error('Profile fetch failed:', profileResult.reason)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  // Submit organizer request
  const handleOrganizerRequest = async (e) => {
    e.preventDefault()

    setOrganizerError('')
    setOrganizerSuccess('')

    if (!organizerMessage.trim()) {
      setOrganizerError('Please enter your reason for becoming an organizer.')
      return
    }

    try {
      setOrganizerSubmitting(true)

      const { data } = await userService.requestOrganizer(
        organizerMessage.trim()
      )

      setOrganizerSuccess(
        data.message || 'Organizer request submitted successfully.'
      )

      setOrganizerMessage('')

      const profileResponse = await userService.profile()
      setProfile(profileResponse.data.user)
    } catch (error) {
      setOrganizerError(
        error.response?.data?.message ||
        'Unable to submit organizer request. Please try again.'
      )
    } finally {
      setOrganizerSubmitting(false)
    }
  }

  // Copy Organizer ID
  const copyOrganizerId = async () => {
    try {
      await navigator.clipboard.writeText(profile.organizerId)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setOrganizerError('Unable to copy Organizer ID.')
    }
  }

  // Download PDF Ticket
  const downloadTicket = (booking) => {
    try {
      if (!booking.qrCode) {
        alert('QR ticket is not available yet.')
        return
      }

      const event = booking.event || {}
      const attendeeName =
        profile?.fullName || booking.user?.fullName || 'Attendee'

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })

      const pageWidth = 210
      const margin = 15

      doc.setProperties({
        title: `EventEase Ticket - ${booking.bookingId}`,
        subject: event.title || 'Event Ticket',
        author: 'EventEase',
      })

      // Header
      doc.setFillColor(91, 33, 182)
      doc.rect(0, 0, pageWidth, 42, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(23)
      doc.text('EventEase', margin, 18)

      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')
      doc.text('DISCOVER. BOOK. CELEBRATE.', margin, 27)

      doc.setFontSize(17)
      doc.setFont('helvetica', 'bold')
      doc.text('EVENT TICKET', pageWidth - margin, 19, {
        align: 'right',
      })

      // Ticket background
      doc.setFillColor(248, 250, 252)
      doc.roundedRect(12, 50, 186, 190, 4, 4, 'F')

      // Booking ID
      doc.setTextColor(100, 60, 180)
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.text('BOOKING ID', 20, 63)

      doc.setTextColor(20, 20, 30)
      doc.setFontSize(11)
      doc.text(booking.bookingId, 20, 71)

      // Event title
      doc.setFontSize(9)
      doc.setTextColor(120, 120, 130)
      doc.text('EVENT NAME', 20, 85)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(17)
      doc.setTextColor(25, 25, 35)

      const eventTitle = doc.splitTextToSize(
        event.title || 'Event',
        105
      )

      doc.text(eventTitle.slice(0, 2), 20, 94)

      // Attendee
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(120, 120, 130)
      doc.text('ATTENDEE', 20, 119)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.setTextColor(25, 25, 35)
      doc.text(attendeeName, 20, 126)

      // Event date
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(120, 120, 130)
      doc.text('EVENT DATE', 20, 140)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(25, 25, 35)
      doc.text(formatPdfDate(event.startDate), 20, 147)

      // Start time
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(120, 120, 130)
      doc.text('START TIME', 20, 160)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(25, 25, 35)
      doc.text(formatEventTime(event.startDate), 20, 167)

      // Venue
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(120, 120, 130)
      doc.text('VENUE', 20, 180)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(25, 25, 35)

      const venue = [
        event.venue,
        event.city,
        event.location,
      ].filter(Boolean).join(', ') || 'Venue unavailable'

      const venueLines = doc.splitTextToSize(venue, 100)
      doc.text(venueLines.slice(0, 3), 20, 187)

      // QR Code
      doc.setFillColor(255, 255, 255)
      doc.roundedRect(132, 85, 57, 70, 3, 3, 'F')

      doc.addImage(
        booking.qrCode,
        'PNG',
        135,
        88,
        51,
        51
      )

      doc.setTextColor(80, 80, 90)
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.text('SCAN AT ENTRY', 160.5, 147, {
        align: 'center',
      })

      // Ticket details
      doc.setDrawColor(210, 210, 220)
      doc.line(20, 205, 190, 205)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(110, 110, 120)
      doc.text('TICKETS', 20, 216)
      doc.text('AMOUNT', 82, 216)
      doc.text('PAYMENT STATUS', 140, 216)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(25, 25, 35)

      doc.text(String(booking.ticketQuantity || 1), 20, 225)

      const amount = new Intl.NumberFormat('en-IN', {
        maximumFractionDigits: 2,
      }).format(Number(booking.totalAmount || 0))

      doc.text(`INR ${amount}`, 82, 225)

      doc.text(
        String(booking.paymentStatus || 'pending').toUpperCase(),
        140,
        225
      )

      // Footer
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(110, 110, 120)
      doc.text(
        'Please carry this ticket and show the QR code at the event entry.',
        pageWidth / 2,
        258,
        { align: 'center' }
      )

      doc.setFont('helvetica', 'bold')
      doc.setTextColor(100, 60, 180)
      doc.text('Thank you for choosing EventEase!', pageWidth / 2, 267, {
        align: 'center',
      })

      doc.save(`${booking.bookingId}-EventEase-Ticket.pdf`)
    } catch (error) {
      console.error('Ticket PDF Error:', error)
      alert('Unable to generate ticket PDF. Please try again.')
    }
  }

  if (loading) return <Loading />

  // PROFILE SECTION
  if (section === 'profile') {
    const requestStatus =
      profile?.organizerRequestStatus || 'none'

    const isOrganizer = profile?.role === 'organizer'
    const isAdmin = profile?.role === 'admin'

    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-black text-slate-950">
          My Profile
        </h1>

        {/* Profile Information */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-violet-100 text-violet-700">
            <User size={28} />
          </div>

          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-bold uppercase text-slate-400">
                Name
              </dt>
              <dd className="mt-1 font-bold">
                {profile?.fullName || '—'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-bold uppercase text-slate-400">
                Email
              </dt>
              <dd className="mt-1 font-bold">
                {profile?.email || '—'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-bold uppercase text-slate-400">
                Role
              </dt>
              <dd className="mt-1 font-bold capitalize">
                {profile?.role || '—'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-bold uppercase text-slate-400">
                Account Created
              </dt>
              <dd className="mt-1 font-bold">
                {profile?.createdAt
                  ? formatDate(profile.createdAt)
                  : '—'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Organizer Information */}
        {!isAdmin && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-black text-slate-900">
              Organizer Account
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Apply to become an EventEase organizer and manage your own events.
            </p>

            {/* Approved */}
            {isOrganizer && (
              <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
                <div className="flex items-center gap-2 font-bold text-green-800">
                  <CheckCircle size={19} />
                  Organizer Account Approved
                </div>

                <p className="mt-2 text-sm text-green-700">
                  Your organizer account is active.
                </p>

                <p className="mt-4 text-xs font-bold uppercase text-green-700">
                  Your Organizer ID
                </p>

                <div className="mt-2 flex items-center justify-between gap-3 rounded-lg bg-white p-3">
                  <span className="break-all font-black text-green-900">
                    {profile?.organizerId || 'ID unavailable'}
                  </span>

                  {profile?.organizerId && (
                    <button
                      type="button"
                      onClick={copyOrganizerId}
                      className="flex shrink-0 items-center gap-1 text-sm font-bold text-violet-700"
                    >
                      {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Pending */}
            {!isOrganizer && requestStatus === 'pending' && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="font-bold text-amber-800">
                  Request Pending
                </p>

                <p className="mt-2 text-sm text-amber-700">
                  Your organizer request has been submitted.
                  Please wait for admin approval.
                </p>

                {profile?.organizerRequestMessage && (
                  <p className="mt-3 text-sm text-amber-800">
                    <strong>Your message:</strong>{' '}
                    {profile.organizerRequestMessage}
                  </p>
                )}
              </div>
            )}

            {/* Rejected */}
            {!isOrganizer && requestStatus === 'rejected' && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="font-bold text-red-800">
                  Request Rejected
                </p>

                <p className="mt-2 text-sm text-red-700">
                  Your previous request was rejected.
                  You can submit a new request below.
                </p>
              </div>
            )}

            {/* Request Form */}
            {!isOrganizer &&
              requestStatus !== 'pending' &&
              requestStatus !== 'approved' && (
                <form
                  onSubmit={handleOrganizerRequest}
                  className="mt-5 space-y-4"
                >
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Why do you want to become an organizer?
                    </label>

                    <textarea
                      value={organizerMessage}
                      onChange={(e) =>
                        setOrganizerMessage(e.target.value)
                      }
                      rows={4}
                      maxLength={500}
                      placeholder="Tell us why you want to organize events..."
                      className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-violet-500"
                      required
                    />

                    <p className="mt-1 text-right text-xs text-slate-400">
                      {organizerMessage.length}/500
                    </p>
                  </div>

                  {organizerError && (
                    <p className="text-sm text-red-600">
                      {organizerError}
                    </p>
                  )}

                  {organizerSuccess && (
                    <p className="text-sm text-green-600">
                      {organizerSuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={organizerSubmitting}
                    className="w-full rounded-xl bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {organizerSubmitting
                      ? 'Submitting...'
                      : 'Apply to Become Organizer'}
                  </button>
                </form>
              )}
          </div>
        )}
      </div>
    )
  }

  // BOOKINGS SECTION
  if (section === 'bookings') {
    return (
      <div>
        <h1 className="text-2xl font-black text-slate-950">
          My Bookings
        </h1>

        {bookings.length ? (
          <div className="mt-6 grid gap-5">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-400">
                      {booking.bookingId}
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-slate-900">
                      {booking.event?.title || 'Event'}
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                      {booking.event?.startDate
                        ? formatDate(booking.event.startDate)
                        : 'Date unavailable'}
                      {' · '}
                      {booking.ticketQuantity} ticket(s)
                      {' · '}
                      {formatCurrency(booking.totalAmount)}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-sm font-bold capitalize">
                      {booking.bookingStatus}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Payment: {booking.paymentStatus}
                    </p>

                    {booking.bookingStatus === 'pending' && (
                      <Link
                        to={`/payment/${booking.bookingId}`}
                        state={{ booking, event: booking.event }}
                        className="mt-3 inline-block text-sm font-bold text-violet-700"
                      >
                        Complete payment
                      </Link>
                    )}

                    {booking.bookingStatus === 'confirmed' && (
                      <Link
                        to={`/dashboard/bookings/${booking.bookingId}`}
                        state={{ booking }}
                        className="mt-3 inline-block text-sm font-bold text-violet-700"
                      >
                        View ticket
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="No bookings yet"
              description="Explore events and book your first ticket."
            />
          </div>
        )}
      </div>
    )
  }

  // TICKET DETAILS SECTION
  if (section === 'ticket') {
    const bookingId = window.location.pathname.split('/').pop()

    const booking = bookings.find(
      (item) => item.bookingId === bookingId
    )

    if (!booking) {
      return <EmptyState title="Booking not found" />
    }

    const event = booking.event || {}

    return (
      <div className="mx-auto max-w-xl">
        <h1 className="text-2xl font-black text-slate-950">
          Ticket Details
        </h1>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-center">
          <p className="text-xs font-bold text-violet-600">
            BOOKING ID
          </p>

          <p className="mt-1 break-all text-sm font-black text-slate-900">
            {booking.bookingId}
          </p>

          <h2 className="mt-4 text-xl font-black">
            {event.title || 'Event'}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {event.startDate
              ? formatDate(event.startDate)
              : 'Date unavailable'}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {event.venue || 'Venue unavailable'}
          </p>

          {booking.qrCode ? (
            <img
              src={booking.qrCode}
              alt="Ticket QR code"
              className="mx-auto mt-5 h-64 w-64 border bg-white p-2"
            />
          ) : (
            <div className="mx-auto mt-5 grid h-64 w-64 place-items-center rounded-xl bg-slate-100 text-slate-400">
              <Ticket size={44} />
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-400">Tickets</p>
              <strong>{booking.ticketQuantity}</strong>
            </div>

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-400">Booking Status</p>
              <strong className="capitalize">
                {booking.bookingStatus}
              </strong>
            </div>

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-400">Payment</p>
              <strong className="capitalize">
                {booking.paymentStatus}
              </strong>
            </div>

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-400">Amount</p>
              <strong>{formatCurrency(booking.totalAmount)}</strong>
            </div>
          </div>

          <button
            onClick={() => downloadTicket(booking)}
            disabled={!booking.qrCode}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 py-3 font-bold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={18} />
            Download PDF Ticket
          </button>
        </div>
      </div>
    )
  }

  // OVERVIEW SECTION
  const upcoming = bookings.filter(
    (booking) =>
      booking.bookingStatus === 'confirmed' &&
      booking.event?.startDate &&
      new Date(booking.event.startDate) >= new Date()
  ).length

  const confirmed = bookings.filter(
    (booking) => booking.bookingStatus === 'confirmed'
  ).length

  return (
    <div>
      <h1 className="text-2xl font-black text-slate-950">
        Overview
      </h1>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        {[
          ['Total bookings', bookings.length, Ticket],
          ['Upcoming events', upcoming, Calendar],
          ['Confirmed tickets', confirmed, Ticket],
        ].map(([label, value, Icon]) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-violet-100 text-violet-700">
              <Icon size={19} />
            </span>

            <p className="mt-5 text-sm text-slate-500">
              {label}
            </p>

            <p className="mt-1 text-3xl font-black text-slate-950">
              {value}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-lg font-bold">
        Recent bookings
      </h2>

      {bookings.length ? (
        <div className="mt-4 space-y-3">
          {bookings.slice(0, 5).map((booking) => (
            <div
              key={booking._id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="font-bold">
                  {booking.event?.title || 'Event'}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {booking.bookingId}
                </p>
              </div>

              <span className="text-sm font-bold capitalize">
                {booking.bookingStatus}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState title="No recent bookings" />
        </div>
      )}
    </div>
  )
}
