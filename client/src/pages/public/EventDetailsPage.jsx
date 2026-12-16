import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Calendar, MapPin, Minus, Plus, Ticket } from 'lucide-react'
import { eventService } from '../../services/eventService'
import { bookingService } from '../../services/bookingService'
import { useAuth } from '../../context/AuthContext'
import Loading from '../../components/Loading'
import EmptyState from '../../components/EmptyState'
import { formatCurrency, formatDate } from '../../components/EventCard'
import { getErrorMessage } from '../../services/api'

export default function EventDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    eventService.list({ limit: 50 })
      .then(({ data }) => setEvent((data.events || []).find((item) => item._id === id) || null))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  const createBooking = async () => {
    if (!user) return navigate('/login', { state: { from: `/events/${id}` } })
    setBooking(true)
    setError('')
    try {
      const { data } = await bookingService.create({ eventId: id, ticketQuantity: quantity })
      navigate(`/payment/${data.booking.bookingId}`, { state: { booking: data.booking, event } })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBooking(false)
    }
  }

  if (loading) return <Loading />
  if (!event) return <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><EmptyState title="Event not found" /></div>

  const soldOut = event.availableTickets <= 0
  const total = event.ticketPrice * quantity

  return (
    <div className="bg-slate-50 min-h-[70vh]">
      <div className="h-72 md:h-96 bg-slate-900">
        {event.bannerImage ? <img src={event.bannerImage} alt={event.title} className="h-full w-full object-cover opacity-90" /> : <div className="grid h-full place-items-center text-slate-500"><Calendar size={70} /></div>}
      </div>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
          <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">{event.category}</span>
          <h1 className="mt-4 text-3xl font-black text-slate-950 md:text-4xl">{event.title}</h1>
          <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-600">
            <span className="flex items-center gap-2"><Calendar size={17} className="text-violet-600" />{formatDate(event.startDate)} – {formatDate(event.endDate)}</span>
            <span className="flex items-center gap-2"><MapPin size={17} className="text-violet-600" />{event.venue}, {event.city}</span>
          </div>
          <div className="mt-8 border-t border-slate-100 pt-7"><h2 className="text-xl font-bold text-slate-900">About this event</h2><p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{event.description}</p></div>
          <div className="mt-8 grid gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-2"><div><p className="text-xs font-bold uppercase text-slate-400">Venue</p><p className="mt-1 font-semibold text-slate-800">{event.venue}</p></div><div><p className="text-xs font-bold uppercase text-slate-400">Address</p><p className="mt-1 font-semibold text-slate-800">{event.address}, {event.city}</p></div></div>
          {event.organizer && <div className="mt-6 text-sm text-slate-500">Organized by <span className="font-bold text-slate-800">{event.organizer.fullName}</span></div>}
        </div>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-lg lg:sticky lg:top-24">
          <p className="text-sm text-slate-500">Ticket price</p><p className="mt-1 text-3xl font-black text-slate-950">{event.ticketPrice === 0 ? 'Free' : formatCurrency(event.ticketPrice)}</p>
          <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 p-3"><span className="flex items-center gap-2 text-sm font-bold"><Ticket size={17} />Quantity</span><div className="flex items-center gap-3"><button disabled={quantity <= 1} onClick={() => setQuantity((value) => value - 1)} className="grid h-8 w-8 place-items-center rounded-lg border disabled:opacity-40"><Minus size={14} /></button><span className="w-5 text-center font-bold">{quantity}</span><button disabled={quantity >= 10 || quantity >= event.availableTickets} onClick={() => setQuantity((value) => value + 1)} className="grid h-8 w-8 place-items-center rounded-lg border disabled:opacity-40"><Plus size={14} /></button></div></div>
          <div className="mt-5 flex justify-between border-t border-slate-100 pt-4"><span className="font-bold text-slate-700">Total</span><span className="text-xl font-black text-slate-950">{formatCurrency(total)}</span></div>
          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={soldOut || booking} onClick={createBooking} className="mt-5 w-full rounded-xl bg-violet-700 py-3.5 font-bold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300">{booking ? 'Creating booking...' : soldOut ? 'Sold Out' : 'Book Now'}</button>
          <p className="mt-3 text-center text-xs text-slate-400">{event.availableTickets} tickets available</p>
        </aside>
      </div>
    </div>
  )
}
