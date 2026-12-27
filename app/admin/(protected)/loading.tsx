export default function Loading() {
  return (
    <div className="max-w-xl mx-auto space-y-3 animate-pulse" role="status" aria-label="Yükleniyor">
      <div className="h-11 rounded-xl bg-beige" />
      <div className="h-28 rounded-2xl bg-white" />
      <div className="h-28 rounded-2xl bg-white" />
    </div>
  )
}
