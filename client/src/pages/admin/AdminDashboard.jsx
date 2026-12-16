
import { useEffect, useState } from 'react'
import { bookingService } from '../../services/bookingService'
import { eventService } from '../../services/eventService'
import { userService } from '../../services/userService'
import { adminService } from '../../services/adminService'
import { getErrorMessage } from '../../services/api'
import Loading from '../../components/Loading'
import EmptyState from '../../components/EmptyState'
import { formatCurrency, formatDate } from '../../components/EventCard'
import QrScanner from '../../components/QrScanner'

export default function AdminDashboard({ section = 'overview' }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [events, setEvents] = useState([])
  const [bookings, setBookings] = useState([])
  const [pending, setPending] = useState([])
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    isActive: '',
    status: '',
    category: '',
    paymentStatus: '',
    bookingStatus: '',
  })

  const loadUsers = (params = {}) =>
    userService.adminList(params).then(({ data }) =>
      setUsers(data.users || [])
    )

  const loadEvents = (params = {}) =>
    eventService.adminList(params).then(({ data }) =>
      setEvents(data.events || [])
    )

  const loadBookings = (params = {}) =>
    bookingService.adminList(params).then(({ data }) =>
      setBookings(data.bookings || [])
    )

  const loadPending = () =>
    adminService.pendingPayments().then(({ data }) =>
      setPending(data.bookings || [])
    )

  useEffect(() => {
    let active = true

    setError('')
    setLoading(true)

    // Scanner section does not need admin dashboard API.
    if (section === 'scanner') {
      setLoading(false)
      return () => {
        active = false
      }
    }

    const loadSection = async () => {
      try {
        if (section === 'overview') {
          const { data } = await adminService.dashboard()
          if (active) setStats(data.dashboard || null)
        }

        if (section === 'users') await loadUsers()
        if (section === 'events') await loadEvents()
        if (section === 'bookings') await loadBookings()
        if (section === 'payments') await loadPending()
      } catch (err) {
        if (active) setError(getErrorMessage(err))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadSection()

    return () => {
      active = false
    }
  }, [section])

  if (loading) return <Loading />

  // QR Scanner
  if (section === 'scanner') {
    return (
      <div>
        <h1 className="text-2xl font-black">
          QR Ticket Verification
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Scan a confirmed EventEase ticket to verify entry.
        </p>

        <div className="mt-6">
          <QrScanner />
        </div>
      </div>
    )
  }

  // User Management
  if (section === 'users') {
    return (
      <div>
        <h1 className="text-2xl font-black">User Management</h1>

        <div className="mt-5 flex flex-wrap gap-3">
          <input
            value={filters.search}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value })
            }
            placeholder="Search name or email"
            className="rounded-xl border border-slate-200 px-3 py-2"
          />

          <select
            value={filters.role}
            onChange={(e) =>
              setFilters({ ...filters, role: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="">All roles</option>
            <option value="user">User</option>
            <option value="organizer">Organizer</option>
            <option value="admin">Admin</option>
          </select>

          <select
            value={filters.isActive}
            onChange={(e) =>
              setFilters({ ...filters, isActive: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <button
            onClick={() =>
              loadUsers({
                search: filters.search,
                role: filters.role,
                isActive: filters.isActive,
              }).catch((err) => setError(getErrorMessage(err)))
            }
            className="rounded-xl bg-violet-700 px-4 py-2 font-bold text-white"
          >
            Search
          </button>
        </div>

        {error && <p className="mt-4 text-red-600">{error}</p>}

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-t border-slate-100">
                    <td className="p-4">
                      <p className="font-bold">{user.fullName}</p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </td>

                    <td className="capitalize">{user.role}</td>

                    <td>
                      <span
                        className={
                          user.isActive
                            ? 'text-emerald-600'
                            : 'text-red-600'
                        }
                      >
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="p-4">
                      {user.role !== 'admin' && (
                        <button
                          onClick={async () => {
                            try {
                              await userService.updateStatus(
                                user._id,
                                !user.isActive
                              )

                              await loadUsers({
                                search: filters.search,
                                role: filters.role,
                                isActive: filters.isActive,
                              })
                            } catch (err) {
                              setError(getErrorMessage(err))
                            }
                          }}
                          className="rounded-lg border px-3 py-2 font-bold"
                        >
                          {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  // Event Management
  if (section === 'events') {
    return (
      <div>
        <h1 className="text-2xl font-black">Event Management</h1>

        <div className="mt-5 flex flex-wrap gap-3">
          <input
            value={filters.search}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value })
            }
            placeholder="Search events"
            className="rounded-xl border border-slate-200 px-3 py-2"
          />

          <select
            value={filters.status}
            onChange={(e) =>
              setFilters({ ...filters, status: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button
            onClick={() =>
              loadEvents({
                search: filters.search,
                status: filters.status,
              }).catch((err) => setError(getErrorMessage(err)))
            }
            className="rounded-xl bg-violet-700 px-4 py-2 font-bold text-white"
          >
            Search
          </button>
        </div>

        {error && <p className="mt-4 text-red-600">{error}</p>}

        <div className="mt-6 grid gap-4">
          {events.length ? (
            events.map((event) => (
              <div
                key={event._id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-violet-600">
                      {event.category}
                    </p>

                    <h2 className="mt-1 font-bold">{event.title}</h2>

                    <p className="mt-2 text-sm text-slate-500">
                      {event.venue}, {event.city} · {formatDate(event.startDate)}
                    </p>
                  </div>

                  <span className="h-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize">
                    {event.status}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="No events found" />
          )}
        </div>
      </div>
    )
  }

  // Booking Management
  if (section === 'bookings') {
    return (
      <div>
        <h1 className="text-2xl font-black">Booking Management</h1>

        <div className="mt-5 flex flex-wrap gap-3">
          <input
            value={filters.search}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value })
            }
            placeholder="Booking ID"
            className="rounded-xl border border-slate-200 px-3 py-2"
          />

          <select
            value={filters.paymentStatus}
            onChange={(e) =>
              setFilters({ ...filters, paymentStatus: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="">Payment status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <select
            value={filters.bookingStatus}
            onChange={(e) =>
              setFilters({ ...filters, bookingStatus: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="">Booking status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button
            onClick={() =>
              loadBookings({
                search: filters.search,
                paymentStatus: filters.paymentStatus,
                bookingStatus: filters.bookingStatus,
              }).catch((err) => setError(getErrorMessage(err)))
            }
            className="rounded-xl bg-violet-700 px-4 py-2 font-bold text-white"
          >
            Filter
          </button>
        </div>

        {error && <p className="mt-4 text-red-600">{error}</p>}

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-4">Booking</th>
                  <th>Customer</th>
                  <th>Event</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id} className="border-t border-slate-100">
                    <td className="p-4 font-bold">{booking.bookingId}</td>
                    <td>{booking.user?.fullName}</td>
                    <td>{booking.event?.title}</td>
                    <td>{formatCurrency(booking.totalAmount)}</td>
                    <td>
                      <p className="capitalize">{booking.bookingStatus}</p>
                      <p className="text-xs text-slate-400">
                        {booking.paymentStatus}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  // Pending UPI Payments
  if (section === 'payments') {
    return (
      <div>
        <h1 className="text-2xl font-black">Pending UPI Payments</h1>

        {error && <p className="mt-4 text-red-600">{error}</p>}

        {pending.length ? (
          <div className="mt-6 grid gap-4">
            {pending.map((booking) => (
              <div
                key={booking._id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-400">
                      {booking.bookingId}
                    </p>

                    <h2 className="mt-1 font-bold">
                      {booking.event?.title}
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                      {booking.user?.fullName} · {booking.upiTransactionId} ·{' '}
                      {formatCurrency(booking.totalAmount)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        const confirmed = window.confirm(
                          'Verify this payment in PhonePe transaction history before approving. Approve only if amount and UTR are correct?'
                        )

                        if (!confirmed) return

                        try {
                          await adminService.approvePayment(booking.bookingId)
                          await loadPending()
                        } catch (err) {
                          setError(getErrorMessage(err))
                        }
                      }}
                      className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white"
                    >
                      Approve
                    </button>

                    <button
                      onClick={async () => {
                        const note =
                          window.prompt(
                            'Rejection note',
                            'Payment could not be verified'
                          ) || ''

                        try {
                          await adminService.rejectPayment(
                            booking.bookingId,
                            note
                          )
                          await loadPending()
                        } catch (err) {
                          setError(getErrorMessage(err))
                        }
                      }}
                      className="rounded-lg border border-red-200 px-4 py-2 font-bold text-red-600"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="No pending payments"
              description="All submitted UPI payments have been reviewed."
            />
          </div>
        )}
      </div>
    )
  }

  // Admin Overview
  const dashboard = stats || {}

  const cards = [
    ['Total users', dashboard.totalUsers],
    ['Organizers', dashboard.totalOrganizers],
    ['Total events', dashboard.totalEvents],
    ['Published events', dashboard.publishedEvents],
    ['Bookings', dashboard.totalBookings],
    ['Confirmed bookings', dashboard.confirmedBookings],
    ['Total revenue', formatCurrency(dashboard.totalRevenue || 0)],
  ]

  return (
    <div>
      <h1 className="text-2xl font-black">Admin Overview</h1>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-black">{value ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-lg font-bold">Recent bookings</h2>

          {dashboard.recentBookings?.length ? (
            <div className="space-y-3">
              {dashboard.recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <p className="font-bold">
                    {booking.event?.title || 'Event'}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {booking.user?.fullName} · {booking.bookingId}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent bookings" />
          )}
        </div>

        <div>
          <h2 className="mb-4 text-lg font-bold">
            Event-wise confirmed bookings
          </h2>

          {dashboard.eventWiseStats?.length ? (
            <div className="space-y-3">
              {dashboard.eventWiseStats.map((item) => (
                <div
                  key={item.eventId}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex justify-between gap-3">
                    <p className="font-bold">{item.eventTitle}</p>
                    <p className="font-bold text-violet-700">
                      {formatCurrency(item.revenue)}
                    </p>
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {item.totalBookings} bookings · {item.totalTicketsSold} tickets
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No confirmed event statistics" />
          )}
        </div>
      </div>
    </div>
  )
}
