export default function Loading({ label = 'Loading...' }) {
  return (
    <div className="grid min-h-48 place-items-center text-slate-500">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-violet-100 border-t-violet-700" />
        <p className="mt-3 text-sm font-semibold">{label}</p>
      </div>
    </div>
  )
}
