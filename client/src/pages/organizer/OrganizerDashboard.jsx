
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  Eye,
  Send,
  Ticket,
  IndianRupee,
  MapPin,
  Clock,
  X,
} from 'lucide-react'

import { eventService } from '../../services/eventService'
import { getErrorMessage } from '../../services/api'
import Loading from '../../components/Loading'

const initialForm = {
  title: '',
  description: '',
  category: 'Technology',
  venue: '',
  city: '',
  address: '',
  startDate: '',
  endDate: '',
  ticketPrice: 0,
  totalTickets: 100,
  bannerImage: '',
}

const categories = [
  'Technology',
  'Music',
  'Business',
  'Education',
  'Sports',
  'Art',
  'Food',
  'Other',
]

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Not available'

export default function OrganizerDashboard({ section = 'overview' }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [actionId, setActionId] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const { data } = await eventService.myEvents()
      setEvents(data.events || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (section === 'overview' || section === 'manage') {
      loadEvents()
    } else {
      setLoading(false)
    }
  }, [section, loadEvents])

  const updateForm = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const payload = {
        ...form,
        ticketPrice: Number(form.ticketPrice),
        totalTickets: Number(form.totalTickets),
      }

      if (payload.totalTickets < 1) {
        throw new Error('Total tickets must be at least 1.')
      }

      if (payload.ticketPrice < 0) {
        throw new Error('Ticket price cannot be negative.')
      }

      if (!payload.startDate || !payload.endDate) {
        throw new Error('Please select event start and end date.')
      }

      if (new Date(payload.endDate) <= new Date(payload.startDate)) {
        throw new Error('End date must be later than start date.')
      }

      if (editingId) {
        await eventService.update(editingId, payload)
        setMessage('Event updated successfully.')
      } else {
        await eventService.create(payload)
        setMessage('Event created successfully.')
      }

      setForm(initialForm)
      setEditingId(null)

      if (section === 'create') {
        await loadEvents()
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (event) => {
    setEditingId(event._id)

    setForm({
      title: event.title || '',
      description: event.description || '',
      category: event.category || 'Technology',
      venue: event.venue || '',
      city: event.city || '',
      address: event.address || '',
      startDate: event.startDate
        ? new Date(event.startDate).toISOString().slice(0, 16)
        : '',
      endDate: event.endDate
        ? new Date(event.endDate).toISOString().slice(0, 16)
        : '',
      ticketPrice: event.ticketPrice ?? 0,
      totalTickets: event.totalTickets ?? 100,
      bannerImage: event.bannerImage || '',
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePublish = async (id) => {
    if (!window.confirm('Do you want to publish this event?')) return

    try {
      setActionId(id)
      setError('')
      setMessage('')

      await eventService.publish(id)
      setMessage('Event published successfully.')
      await loadEvents()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionId('')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete/cancel this event?')) {
      return
    }

    try {
      setActionId(id)
      setError('')
      setMessage('')

      await eventService.cancel(id)
      setEvents((prev) => prev.filter((event) => event._id !== id))
      setMessage('Event deleted successfully.')

      if (editingId === id) {
        setForm(initialForm)
        setEditingId(null)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionId('')
    }
  }

  const publishedEvents = events.filter((event) => event.published)
  const draftEvents = events.filter((event) => !event.published)

  if (loading) return <Loading />

  if (section === 'profile') {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-black text-slate-900">
          Organizer Profile
        </h1>

        <div className="rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Account Information
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Manage your personal account information from your user profile.
          </p>

          <Link
            to="/dashboard/profile"
            className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            Open My Profile
          </Link>
        </div>
      </div>
    )
  }

  if (section === 'create') {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            {editingId ? 'Edit Event' : 'Create New Event'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter event details and submit your event.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border bg-white p-5 sm:p-7"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Event Title *
            </label>
            <input
              name="title"
              value={form.title}
              onChange={updateForm}
              required
              maxLength={120}
              placeholder="Enter event title"
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Description *
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={updateForm}
              required
              rows={4}
              placeholder="Describe your event"
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Category *
              </label>
              <select
                name="category"
                value={form.category}
                onChange={updateForm}
                className="w-full rounded-xl border px-4 py-3"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Venue *
              </label>
              <input
                name="venue"
                value={form.venue}
                onChange={updateForm}
                required
                placeholder="Venue name"
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                City *
              </label>
              <input
                name="city"
                value={form.city}
                onChange={updateForm}
                required
                placeholder="City"
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Address
              </label>
              <input
                name="address"
                value={form.address}
                onChange={updateForm}
                placeholder="Full address"
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Start Date & Time *
              </label>
              <input
                type="datetime-local"
                name="startDate"
                value={form.startDate}
                onChange={updateForm}
                required
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                End Date & Time *
              </label>
              <input
                type="datetime-local"
                name="endDate"
                value={form.endDate}
                onChange={updateForm}
                required
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Ticket Price (₹) *
              </label>
              <input
                type="number"
                name="ticketPrice"
                value={form.ticketPrice}
                onChange={updateForm}
                min="0"
                required
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Total Tickets *
              </label>
              <input
                type="number"
                name="totalTickets"
                value={form.totalTickets}
                onChange={updateForm}
                min="1"
                required
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Banner Image URL
            </label>
            <input
              type="url"
              name="bannerImage"
              value={form.bannerImage}
              onChange={updateForm}
              placeholder="https://example.com/event-image.jpg"
              className="w-full rounded-xl border px-4 py-3"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus size={18} />
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Event'
                  : 'Create Event'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setForm(initialForm)
                  setEditingId(null)
                  setError('')
                }}
                className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 font-semibold"
              >
                <X size={18} /> Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>
    )
  }

  if (section === 'manage') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Manage Events
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View, edit, publish and manage your events.
            </p>
          </div>

          <Link
            to="/organizer/create"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
          >
            <Plus size={17} /> Create Event
          </Link>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Total Events" value={events.length} icon={<CalendarDays />} />
          <StatCard title="Published" value={publishedEvents.length} icon={<Eye />} />
          <StatCard title="Drafts" value={draftEvents.length} icon={<Ticket />} />
        </div>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-white py-14 text-center">
            <CalendarDays size={38} className="mx-auto text-slate-400" />
            <h3 className="mt-3 font-bold text-slate-800">
              No events created yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Create your first event to get started.
            </p>
            <Link
              to="/organizer/create"
              className="mt-4 inline-flex rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white"
            >
              Create Event
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {events.map((event) => (
              <div
                key={event._id}
                className="overflow-hidden rounded-2xl border bg-white"
              >
                {event.bannerImage && (
                  <img
                    src={event.bannerImage}
                    alt={event.title}
                    className="h-44 w-full object-cover"
                  />
                )}

                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {event.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {event.category}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                        event.published
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {event.published ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  <p className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin size={16} /> {event.venue}, {event.city}
                  </p>

                  <p className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock size={16} /> {formatDate(event.startDate)}
                  </p>

                  <div className="flex flex-wrap gap-4 border-t pt-3 text-sm">
                    <span className="flex items-center gap-1 font-semibold">
                      <IndianRupee size={15} />
                      {formatCurrency(event.ticketPrice)}
                    </span>
                    <span className="flex items-center gap-1 text-slate-600">
                      <Ticket size={15} />
                      {event.availableTickets ?? 0} tickets available
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t pt-4">
                    <button
                      onClick={() => handleEdit(event)}
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50"
                    >
                      <Pencil size={15} /> Edit
                    </button>

                    {!event.published && (
                      <button
                        onClick={() => handlePublish(event._id)}
                        disabled={Boolean(actionId)}
                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        <Send size={15} />
                        {actionId === event._id ? 'Please wait...' : 'Publish'}
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(event._id)}
                      disabled={Boolean(actionId)}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Organizer Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your events and track your event activity.
          </p>
        </div>

        <button
          onClick={loadEvents}
          className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Events" value={events.length} icon={<CalendarDays />} />
        <StatCard title="Published Events" value={publishedEvents.length} icon={<Eye />} />
        <StatCard title="Draft Events" value={draftEvents.length} icon={<Pencil />} />
        <StatCard
          title="Tickets Available"
          value={events.reduce(
            (total, event) => total + Number(event.availableTickets || 0),
            0
          )}
          icon={<Ticket />}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/organizer/create"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700"
        >
          <Plus size={18} /> Create New Event
        </Link>

        <Link
          to="/organizer/manage"
          className="inline-flex items-center gap-2 rounded-xl border bg-white px-5 py-3 font-bold text-slate-700 hover:bg-slate-50"
        >
          <CalendarDays size={18} /> Manage Events
        </Link>
      </div>

      <div className="rounded-2xl border bg-white p-5">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Recent Events
        </h2>

        {events.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            You have not created any events yet.
          </p>
        ) : (
          <div className="space-y-3">
            {events.slice(0, 5).map((event) => (
              <div
                key={event._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
              >
                <div>
                  <h3 className="font-bold text-slate-900">{event.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {event.venue}, {event.city}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(event.startDate)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    event.published
                      ? 'bg-green-100 text-green-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {event.published ? 'Published' : 'Draft'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <span className="rounded-xl bg-indigo-50 p-2 text-indigo-600">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-black text-slate-900">{value}</p>
    </div>
  )
}
