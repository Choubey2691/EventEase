
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ArrowLeft, Mail } from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Please enter your registered email address.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/auth/forgot-password', {
        email: email.trim(),
      })

      setMessage(response.data.message || 'If your account exists, a reset link will be sent to your email.')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to process your request. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-violet-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-black">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-violet-700">
            <CalendarDays size={20} />
          </span>
          EventEase
        </Link>

        <div>
          <p className="text-sm font-bold text-violet-200">Account Recovery</p>
          <h1 className="mt-4 max-w-lg text-5xl font-black leading-tight">
            Get back to your memorable experiences.
          </h1>
        </div>

        <p className="text-sm text-violet-200">
          Your events and tickets are waiting for you.
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-10 flex items-center gap-2 text-lg font-black text-slate-900 lg:hidden"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-700 text-white">
              <CalendarDays size={20} />
            </span>
            EventEase
          </Link>

          <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 text-violet-700">
            <Mail size={26} />
          </div>

          <h1 className="text-3xl font-black text-slate-950">
            Forgot Password?
          </h1>

          <p className="mt-2 text-slate-500">
            Enter your registered email address. We will send you a password reset link.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="text-sm font-bold text-slate-700">
                Email address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                placeholder="you@example.com"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {message && (
              <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-violet-700 py-3.5 font-bold text-white hover:bg-violet-800 disabled:opacity-60"
            >
              {loading ? 'Please wait...' : 'Send Reset Link'}
            </button>
          </form>

          <Link
            to="/login"
            className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-violet-700 hover:text-violet-900"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  )
}
