import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import EventCard from '../../components/EventCard'
import Loading from '../../components/Loading'
import EmptyState from '../../components/EmptyState'
import { eventService } from '../../services/eventService'
import { getErrorMessage } from '../../services/api'

export default function EventsPage() {
  const [params, setParams] = useSearchParams()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pageData, setPageData] = useState({ currentPage: 1, totalPages: 1 })
  const [search, setSearch] = useState(params.get('search') || '')
  const category = params.get('category') || ''
  const city = params.get('city') || ''
  const page = Number(params.get('page') || 1)

  useEffect(() => {
    eventService.list({ search: params.get('search') || '', category, city, page, limit: 12 })
      .then(({ data }) => {
        setEvents(data.events || [])
        setPageData({ currentPage: data.currentPage || 1, totalPages: data.totalPages || 1 })
      })
      .catch((err) => setError(getErrorMessage(err, 'Unable to load events')))
      .finally(() => setLoading(false))
  }, [params, category, city, page])

  const cities = useMemo(() => [...new Set(events.map((event) => event.city).filter(Boolean))], [events])
  const categories = ['Technology', 'Music', 'Business', 'Education', 'Sports', 'Art', 'Food', 'Other']

  const updateParam = (name, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value); else next.delete(name)
    next.delete('page')
    setParams(next)
  }

  const submitSearch = (event) => {
    event.preventDefault()
    updateParam('search', search)
  }

  return (
    <div className="bg-slate-50 min-h-[70vh]">
      <div className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <h1 className="text-4xl font-black text-slate-950">Explore Events</h1>
          <p className="mt-2 text-slate-500">Find experiences that match your interests.</p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-7 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_220px_220px]">
          <form onSubmit={submitSearch} className="flex items-center rounded-xl border border-slate-200 px-3">
            <Search size={18} className="text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events" className="w-full px-3 py-3 outline-none" />
          </form>
          <select value={category} onChange={(e) => updateParam('category', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 outline-none"><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
          <select value={city} onChange={(e) => updateParam('city', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 outline-none"><option value="">All cities</option>{cities.map((item) => <option key={item}>{item}</option>)}</select>
        </div>
        {loading ? <Loading label="Loading events..." /> : error ? <EmptyState title="Unable to load events" description={error} /> : events.length ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{events.map((event) => <EventCard key={event._id} event={event} />)}</div>
            {pageData.totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">{Array.from({ length: pageData.totalPages }, (_, index) => index + 1).map((number) => <button key={number} onClick={() => updateParam('page', String(number))} className={`h-10 w-10 rounded-lg font-bold ${number === pageData.currentPage ? 'bg-violet-700 text-white' : 'border border-slate-200 bg-white'}`}>{number}</button>)}</div>
            )}
          </>
        ) : <EmptyState title="No events found" description="Try another search or remove a filter." />}
      </div>
    </div>
  )
}
