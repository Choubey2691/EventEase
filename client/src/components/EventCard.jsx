/* eslint-disable react-refresh/only-export-components */
import { Calendar, MapPin, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date))
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

export default function EventCard({ event }) {
  return (
    <Link to={`/events/${event._id}`} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-48 overflow-hidden bg-slate-100">
        {event.bannerImage ? (
          <img src={event.bannerImage} alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="grid h-full place-items-center bg-violet-50 text-violet-300"><Calendar size={44} /></div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-violet-700 shadow">{event.category}</span>
      </div>
      <div className="p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-slate-900">{event.title}</h3>
        <div className="mt-3 space-y-2 text-sm text-slate-500">
          <p className="flex items-center gap-2"><Calendar size={16} className="text-violet-600" />{formatDate(event.startDate)}</p>
          <p className="flex items-center gap-2"><MapPin size={16} className="text-violet-600" />{event.venue}, {event.city}</p>
        </div>
        <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-400">Starts from</p>
            <p className="font-black text-slate-900">{event.ticketPrice === 0 ? 'Free' : formatCurrency(event.ticketPrice)}</p>
          </div>
          <span className="flex items-center gap-1 text-xs font-bold text-slate-500"><Ticket size={14} />{event.availableTickets} left</span>
        </div>
      </div>
    </Link>
  )
}
