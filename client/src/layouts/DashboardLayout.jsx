import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { CalendarDays, User, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function DashboardLayout({ links, title = 'Dashboard' }) {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const doLogout = () => { logout(); navigate('/') }

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-18 items-center justify-between border-b border-slate-100 px-5">
          <Link to="/" className="flex items-center gap-2 font-black text-slate-900"><span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-700 text-white"><CalendarDays size={20} /></span>EventEase</Link>
          <button onClick={() => setOpen(false)} className="lg:hidden"><X size={20} /></button>
        </div>
        <nav className="p-4">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>
          <div className="space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${isActive ? 'bg-violet-50 text-violet-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                <Icon size={18} />{label}
              </NavLink>
            ))}
          </div>
        </nav>
        <button onClick={doLogout} className="absolute bottom-5 left-4 right-4 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut size={18} />Logout</button>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-lg border lg:hidden"><Menu size={20} /></button>
          <span className="ml-auto flex items-center gap-2 text-sm font-bold text-slate-700"><span className="grid h-9 w-9 place-items-center rounded-full bg-violet-100 text-violet-700"><User size={17} /></span>{user?.fullName}</span>
        </header>
        <main className="p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  )
}
