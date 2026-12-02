export function LoadingGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Cargando productos">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="glass overflow-hidden">
          <div className="aspect-square animate-pulse bg-white/5" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-3/4 animate-pulse rounded bg-white/10" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="glass flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="text-5xl animate-float">🛸</div>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {children}
    </div>
  )
}
