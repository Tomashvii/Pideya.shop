import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CategoryChips } from '../components/CategoryChips'
import { ProductGrid } from '../components/ProductCard'
import { EmptyState, LoadingGrid } from '../components/States'
import { useStore } from '../context/StoreContext'
import { normalize } from '../lib/format'

type Sort = 'recientes' | 'precio-asc' | 'precio-desc' | 'nombre'

export function CatalogPage() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const { products, categories, loading } = useStore()

  const q = params.get('q') ?? ''
  const onlyPromo = params.get('promo') === '1'
  const sort = (params.get('orden') as Sort) || 'recientes'
  const category = slug ? categories.find((c) => c.slug === slug) : undefined

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    const terms = normalize(q).split(/\s+/).filter(Boolean)
    const catNames = new Map(categories.map((c) => [c.id, c.name]))
    const list = products.filter((p) => {
      if (category && p.category_id !== category.id) return false
      if (onlyPromo && !p.promo_active) return false
      if (!terms.length) return true
      const haystack = normalize(`${p.name} ${p.description} ${catNames.get(p.category_id ?? '') ?? ''} ${p.promo_label ?? ''}`)
      return terms.every((t) => haystack.includes(t))
    })
    const sorted = [...list]
    if (sort === 'precio-asc') sorted.sort((a, b) => a.final_price - b.final_price)
    else if (sort === 'precio-desc') sorted.sort((a, b) => b.final_price - a.final_price)
    else if (sort === 'nombre') sorted.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    return sorted
  }, [products, categories, category, q, onlyPromo, sort])

  const title = category ? `${category.icon ?? ''} ${category.name}`.trim() : q ? `Resultados para “${q}”` : 'Todo el catálogo'

  if (slug && !loading && !category)
    return (
      <EmptyState title="Esta categoría se perdió en el espacio">
        <Link to="/catalogo" className="btn-primary">Ver todo el catálogo</Link>
      </EmptyState>
    )

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
        {!loading && <p className="text-sm text-slate-400">{results.length} producto{results.length === 1 ? '' : 's'}</p>}
      </div>

      <CategoryChips categories={categories} active={slug ?? null} />

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm">
          <input type="checkbox" className="accent-fuchsia-500" checked={onlyPromo} onChange={(e) => setParam('promo', e.target.checked ? '1' : null)} />
          Solo promociones
        </label>
        <select
          value={sort}
          onChange={(e) => setParam('orden', e.target.value === 'recientes' ? null : e.target.value)}
          className="rounded-full border border-white/15 bg-space-950 px-4 py-2 text-sm"
          aria-label="Ordenar"
        >
          <option value="recientes">Más recientes</option>
          <option value="precio-asc">Menor precio</option>
          <option value="precio-desc">Mayor precio</option>
          <option value="nombre">Nombre A-Z</option>
        </select>
        {q && (
          <button type="button" className="btn-ghost" onClick={() => setParam('q', null)}>
            Quitar búsqueda ✕
          </button>
        )}
      </div>

      {loading ? (
        <LoadingGrid />
      ) : results.length ? (
        <ProductGrid products={results} />
      ) : (
        <EmptyState title="No encontramos nada en esta galaxia">
          <p className="text-slate-400">Prueba con otras palabras o explora otra categoría.</p>
          <Link to="/catalogo" className="btn-primary">Ver todo</Link>
        </EmptyState>
      )}
    </div>
  )
}
