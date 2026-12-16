import { CalendarDays, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 text-xl font-black text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-600"><CalendarDays size={20} /></span>
            EventEase
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">Discover. Book. Celebrate. Find memorable events and manage every ticket in one place.</p>
        </div>
        <div>
          <h3 className="font-bold text-white">Explore</h3>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link to="/events" className="hover:text-white">All events</Link>
            <Link to="/about" className="hover:text-white">About us</Link>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-white">Support</h3>
          <div className="mt-3 flex items-center gap-2 text-sm"><Mail size={15} /> support@eventease.local</div>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} EventEase. All rights reserved.
      </div>
    </footer>
  )
}
