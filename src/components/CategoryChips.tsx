import { Link } from 'react-router-dom'
import type { Category } from '../lib/types'
import { CategoryIcon } from '../lib/categoryIcons'

export function CategoryChips({ categories, active }: { categories: Category[]; active?: string | null }) {
  const chip = (isActive: boolean) =>
    `flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-4 text-sm transition-colors ${
      isActive ? 'border-ink bg-ink font-medium text-space-950' : 'border-space-600 text-ink-soft hover:border-ink-mute hover:text-ink'
    }`
  return (
    <nav aria-label="Categorías" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
      <Link to="/catalogo" className={chip(!active)} aria-current={!active ? 'page' : undefined}>Todo</Link>
      {categories.map((c) => (
        <Link key={c.id} to={`/categoria/${c.slug}`} className={chip(active === c.slug)} aria-current={active === c.slug ? 'page' : undefined}>
          <CategoryIcon icon={c.icon} name={c.name} slug={c.slug} className="shrink-0 opacity-80" />
          {c.name}
        </Link>
      ))}
    </nav>
  )
}
