import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown, Menu, User, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const dashboardPath = user?.role === 'admin'
    ? '/admin'
    : user?.role === 'organizer'
      ? '/organizer'
      : '/dashboard'

  const doLogout = () => {
    logout()
    setProfileOpen(false)
    navigate('/')
  }

  const navClass = ({ isActive }) =>
    `text-sm font-semibold transition ${isActive ? 'text-violet-700' : 'text-slate-600 hover:text-violet-700'}`

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-black text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-700 text-white">
            <CalendarDays size={20} />
          </span>
          EventEase
        </Link>
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={navClass}>Home</NavLink>
          <NavLink to="/events" className={navClass}>Explore Events</NavLink>
          <NavLink to="/events" className={navClass}>Categories</NavLink>
          <NavLink to="/about" className={navClass}>About</NavLink>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="relative">
              <button onClick={() => setProfileOpen((value) => !value)} className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-violet-100 text-violet-700"><User size={15} /></span>
                {user.fullName?.split(' ')[0]}
                <ChevronDown size={14} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <Link onClick={() => setProfileOpen(false)} to={dashboardPath} className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Dashboard</Link>
                  <button onClick={doLogout} className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-bold text-slate-700">Login</Link>
              <Link to="/register" className="rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-violet-800">Register</Link>
            </>
          )}
        </div>
        <button aria-label="Toggle menu" onClick={() => setOpen((value) => !value)} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 md:hidden">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <Link onClick={() => setOpen(false)} to="/" className="font-semibold text-slate-700">Home</Link>
            <Link onClick={() => setOpen(false)} to="/events" className="font-semibold text-slate-700">Explore Events</Link>
            <Link onClick={() => setOpen(false)} to="/about" className="font-semibold text-slate-700">About</Link>
            {user ? (
              <>
                <Link onClick={() => setOpen(false)} to={dashboardPath} className="font-semibold text-violet-700">Dashboard</Link>
                <button onClick={doLogout} className="text-left font-semibold text-red-600">Logout</button>
              </>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link onClick={() => setOpen(false)} to="/login" className="flex-1 rounded-xl border border-slate-200 py-2.5 text-center font-bold">Login</Link>
                <Link onClick={() => setOpen(false)} to="/register" className="flex-1 rounded-xl bg-violet-700 py-2.5 text-center font-bold text-white">Register</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
