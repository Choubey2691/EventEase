
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, CalendarDays } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../services/api'

export default function AuthPage({ mode = 'login' }) {
  const isLogin = mode === 'login'
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.email || !form.password || (!isLogin && !form.fullName)) {
      setError('Please complete all required fields.')
      return
    }

    if (!isLogin) {
      if (form.fullName.trim().length < 2) {
        return setError('Full name must be at least 2 characters.')
      }

      if (form.password.length < 8) {
        return setError('Password must be at least 8 characters.')
      }

      if (form.password !== form.confirmPassword) {
        return setError('Passwords do not match.')
      }
    }

    setLoading(true)

    try {
      const user = isLogin
        ? await login({
            email: form.email,
            password: form.password,
          })
        : await register({
            fullName: form.fullName,
            email: form.email,
            password: form.password,
          })

      navigate(
        user.role === 'admin'
          ? '/admin'
          : user.role === 'organizer'
            ? '/organizer'
            : '/dashboard'
      )
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">

      {/* Left Side */}
      <div className="hidden bg-violet-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">

        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-black"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-violet-700">
            <CalendarDays size={20} />
          </span>
          EventEase
        </Link>

        <div>
          <p className="text-sm font-bold text-violet-200">
            Discover. Book. Celebrate.
          </p>

          <h1 className="mt-4 max-w-lg text-5xl font-black leading-tight">
            Your next memorable experience starts here.
          </h1>
        </div>

        <p className="text-sm text-violet-200">
          Event discovery and ticket management made simple.
        </p>
      </div>

      {/* Right Side */}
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

          <h1 className="text-3xl font-black text-slate-950">
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h1>

          <p className="mt-2 text-slate-500">
            {isLogin
              ? 'Login to manage your events and tickets.'
              : 'Join EventEase and start discovering events.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">

            {/* Full Name */}
            {!isLogin && (
              <div>
                <label className="text-sm font-bold text-slate-700">
                  Full name
                </label>

                <input
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  placeholder="Your full name"
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label className="text-sm font-bold text-slate-700">
                Email address
              </label>

              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                placeholder="you@example.com"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-bold text-slate-700">
                Password
              </label>

              <div className="mt-2 flex rounded-xl border border-slate-200 focus-within:border-violet-500">

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="min-w-0 flex-1 rounded-xl px-4 py-3 outline-none"
                  placeholder="Minimum 8 characters"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="px-4 text-slate-400"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>
            </div>

            {/* Forgot Password - Login Only */}
            {isLogin && (
              <div className="flex justify-end -mt-2">
                <Link
                  to="/forgot-password"
                  className="text-sm font-semibold text-violet-700 hover:text-violet-900"
                >
                  Forgot Password?
                </Link>
              </div>
            )}

            {/* Confirm Password */}
            {!isLogin && (
              <div>
                <label className="text-sm font-bold text-slate-700">
                  Confirm password
                </label>

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) =>
                    setForm({ ...form, confirmPassword: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                  placeholder="Confirm your password"
                />
              </div>
            )}

            {/* Error */}
            {error && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-violet-700 py-3.5 font-bold text-white hover:bg-violet-800 disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : isLogin
                  ? 'Login'
                  : 'Create account'}
            </button>

          </form>

          {/* Register / Login Link */}
          <p className="mt-6 text-center text-sm text-slate-500">
            {isLogin ? 'New to EventEase?' : 'Already have an account?'}

            {' '}

            <Link
              to={isLogin ? '/register' : '/login'}
              className="font-bold text-violet-700"
            >
              {isLogin ? 'Create account' : 'Login'}
            </Link>
          </p>

        </div>
      </div>
    </div>
  )
}
