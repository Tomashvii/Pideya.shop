import { Link } from 'react-router-dom'
import type { Category } from '../lib/types'

export function CategoryChips({ categories, active }: { categories: Category[]; active?: string | null }) {
  const chip = (isActive: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${
      isActive
        ? 'border-transparent bg-gradient-to-r from-nebula-500 to-cosmic-400 font-semibold text-white'
        : 'border-white/15 text-slate-300 hover:border-nebula-400/60 hover:text-white'
    }`
  return (
    <nav aria-label="Categorías" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      <Link to="/catalogo" className={chip(!active)}>✨ Todo</Link>
      {categories.map((c) => (
        <Link key={c.id} to={`/categoria/${c.slug}`} className={chip(active === c.slug)}>
          {c.icon ? `${c.icon} ` : ''}{c.name}
        </Link>
      ))}
    </nav>
  )
}
