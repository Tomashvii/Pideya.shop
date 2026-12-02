import { LogoMark } from './Logo'

export function LoadingGrid() {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Cargando productos">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-space-800" />
          <div className="space-y-2 pt-3">
            <div className="h-4 w-3/4 animate-pulse rounded bg-space-800" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-space-800" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="surface flex flex-col items-center gap-3 px-6 py-14 text-center">
      <LogoMark className="h-12 w-12 opacity-80" />
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {children}
    </div>
  )
}
