
import { useCallback, useEffect, useState } from 'react'
import {
  CheckCircle,
  XCircle,
  RefreshCw,
  User,
  Mail,
} from 'lucide-react'

import { adminService } from '../../services/adminService'
import { getErrorMessage } from '../../services/api'
import Loading from '../../components/Loading'

export default function OrganizerRequestsPage() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [actionLoading, setActionLoading] = useState('')

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const { data } = await adminService.pendingOrganizers()
      setRequests(data.requests || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  const approve = async (id) => {
    if (!window.confirm('Approve this organizer request?')) return

    try {
      setActionLoading(id)
      setError('')
      setMessage('')

      const { data } = await adminService.approveOrganizer(id)

      setRequests((prev) => prev.filter((item) => item._id !== id))

      setMessage(
        `${data.organizer?.fullName || 'Organizer'} approved. Organizer ID: ${
          data.organizer?.organizerId || 'Generated'
        }`
      )
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionLoading('')
    }
  }

  const reject = async (id) => {
    if (!window.confirm('Reject this organizer request?')) return

    try {
      setActionLoading(id)
      setError('')
      setMessage('')

      await adminService.rejectOrganizer(id)

      setRequests((prev) => prev.filter((item) => item._id !== id))
      setMessage('Organizer request rejected.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionLoading('')
    }
  }

  if (loading) return <Loading />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Organizer Requests
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review applications and approve or reject organizers.
          </p>
        </div>

        <button
          onClick={loadRequests}
          className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold hover:bg-slate-50"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </p>
      )}

      <div className="rounded-2xl border bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">
            Pending Applications
          </h2>

          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">
            {requests.length} Pending
          </span>
        </div>

        {requests.length === 0 ? (
          <div className="py-12 text-center">
            <CheckCircle className="mx-auto text-green-500" size={36} />
            <p className="mt-3 font-bold text-slate-800">
              No pending requests
            </p>
            <p className="mt-1 text-sm text-slate-500">
              New organizer applications will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request._id}
                className="rounded-xl border p-4"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                        <User size={22} />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          {request.fullName}
                        </h3>

                        <p className="flex items-center gap-1 text-sm text-slate-500">
                          <Mail size={14} />
                          {request.email}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                      {request.organizerRequestMessage ||
                        'No message provided.'}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Applied:{' '}
                      {request.createdAt
                        ? new Date(request.createdAt).toLocaleDateString(
                            'en-IN'
                          )
                        : 'Unknown'}
                    </p>
                  </div>

                  <div className="flex gap-2 sm:flex-col">
                    <button
                      onClick={() => approve(request._id)}
                      disabled={Boolean(actionLoading)}
                      className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircle size={16} />
                      {actionLoading === request._id
                        ? 'Please wait...'
                        : 'Approve'}
                    </button>

                    <button
                      onClick={() => reject(request._id)}
                      disabled={Boolean(actionLoading)}
                      className="flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle size={16} /> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
