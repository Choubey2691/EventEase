import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Search, ShieldCheck, TicketCheck } from 'lucide-react'
import { eventService } from '../../services/eventService'
import EventCard from '../../components/EventCard'
import Loading from '../../components/Loading'

const categories = [
  ['Technology', '💻'], ['Music', '🎵'], ['Business', '💼'],
  ['Education', '🎓'], ['Sports', '🏆'], ['Art', '🎨'], ['Food', '🍽️'],
]

export default function HomePage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    eventService.list({ limit: 8 })
      .then(({ data }) => setEvents(data.events || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/events${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`)
  }

  return (
    <>
      <section className="overflow-hidden bg-slate-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.1fr_.9fr] md:py-24">
          <div>
            <span className="rounded-full bg-violet-100 px-4 py-2 text-sm font-bold text-violet-700">Discover moments that matter</span>
            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-tight text-slate-950 sm:text-5xl md:text-6xl">Discover Amazing Events Near You</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Find experiences, book tickets, and create unforgettable memories.</p>
            <form onSubmit={submitSearch} className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/60 sm:flex-row">
              <div className="flex flex-1 items-center px-3"><Search size={20} className="text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events, venues, or cities" className="w-full px-3 py-3 outline-none" /></div>
              <button className="rounded-xl bg-violet-700 px-6 py-3 font-bold text-white hover:bg-violet-800">Search</button>
            </form>
          </div>
          <div className="relative hidden md:block">
            <div className="ml-auto h-[420px] w-[85%] overflow-hidden rounded-[2rem] bg-violet-200">
              {events[0]?.bannerImage
                ? <img src={events[0].bannerImage} alt={events[0].title} className="h-full w-full object-cover" />
                : <div className="grid h-full place-items-center text-violet-400"><TicketCheck size={80} /></div>}
            </div>
            <div className="absolute bottom-8 left-0 rounded-2xl border border-white/70 bg-white p-5 shadow-xl">
              <p className="text-xs font-bold uppercase text-violet-600">Featured experience</p>
              <p className="mt-1 max-w-[220px] font-bold text-slate-900">{events[0]?.title || 'Explore upcoming events'}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between">
          <div><p className="text-sm font-bold text-violet-600">Browse by interest</p><h2 className="mt-2 text-3xl font-black text-slate-950">Popular Categories</h2></div>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map(([name, icon]) => (
            <Link key={name} to={`/events?category=${encodeURIComponent(name)}`} className="rounded-2xl border border-slate-200 p-5 text-center transition hover:border-violet-300 hover:bg-violet-50">
              <span className="text-3xl">{icon}</span><p className="mt-3 font-bold text-slate-800">{name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between"><div><p className="text-sm font-bold text-violet-600">Don't miss out</p><h2 className="mt-2 text-3xl font-black text-slate-950">Featured & Upcoming Events</h2></div><Link to="/events" className="hidden items-center gap-2 font-bold text-violet-700 sm:flex">View all <ArrowRight size={17} /></Link></div>
          {loading ? <Loading /> : events.length ? (
            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{events.slice(0, 8).map((event) => <EventCard key={event._id} event={event} />)}</div>
          ) : <p className="mt-7 rounded-xl bg-white p-8 text-center text-slate-500">No published events are available yet.</p>}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center"><p className="text-sm font-bold text-violet-600">Built for memorable experiences</p><h2 className="mt-2 text-3xl font-black text-slate-950">Why Choose EventEase</h2></div>
        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {[['Easy discovery', 'Search and filter events by category, city, and availability.', Search], ['Secure bookings', 'Clear booking summaries and verified payment workflow.', ShieldCheck], ['Simple entry', 'Confirmed QR tickets are ready when your payment is approved.', CalendarCheck]].map(([title, text, Icon]) => (
            <div key={title} className="rounded-2xl border border-slate-200 p-7"><span className="grid h-12 w-12 place-items-center rounded-xl bg-violet-100 text-violet-700"><Icon size={23} /></span><h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>
          ))}
        </div>
      </section>

      <section className="bg-violet-700 py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center"><div><h2 className="text-3xl font-black">Ready to find your next event?</h2><p className="mt-2 text-violet-100">Explore experiences and book in a few simple steps.</p></div><Link to="/events" className="rounded-xl bg-white px-6 py-3 font-bold text-violet-700">Explore Events</Link></div>
      </section>
    </>
  )
}
