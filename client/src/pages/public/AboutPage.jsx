export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-sm font-bold text-violet-600">About EventEase</p>
      <h1 className="mt-3 text-4xl font-black text-slate-950">Discover. Book. Celebrate.</h1>
      <p className="mt-6 text-lg leading-8 text-slate-600">EventEase helps people discover local experiences and gives organizers a practical platform to publish events, manage ticket inventory, and verify attendees.</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-3">{[['Discover', 'Find events across categories and cities.'], ['Book', 'Create bookings with clear pricing and payment status.'], ['Celebrate', 'Use confirmed QR tickets for event entry.']].map(([title, text]) => <div key={title} className="rounded-2xl border border-slate-200 p-6"><h2 className="text-xl font-bold text-slate-900">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></div>)}</div>
    </div>
  )
}
