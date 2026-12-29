import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CategoryChips } from '../components/CategoryChips'
import { ProductGrid } from '../components/ProductCard'
import { Seo } from '../components/Seo'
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

  const title = category ? category.name : q ? `Resultados para “${q}”` : onlyPromo ? 'Ofertas' : 'Todo el catálogo'
  const seoTitle = category
    ? `${category.name} · Compra online y pide por WhatsApp | TEKKObuy.com`
    : onlyPromo
      ? 'Ofertas y descuentos · TEKKObuy.com'
      : 'Catálogo completo · TEKKObuy.com'
  const seoDescription = category
    ? `Productos de ${category.name.toLowerCase()} con precios en COP. Arma tu carrito y confirma tu pedido por WhatsApp en un minuto.`
    : 'Explora todo el catálogo de TEKKObuy.com: tecnología, hogar, moda, belleza y más. Pide por WhatsApp sin crear cuenta.'

  if (slug && !loading && !category)
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <Seo title="Categoría no encontrada · TEKKObuy.com" description="Esta categoría no existe." path={`/categoria/${slug}`} noindex />
        <EmptyState title="Esta categoría no existe">
          <Link to="/catalogo" className="btn-primary">Ver todo el catálogo</Link>
        </EmptyState>
      </div>
    )

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:space-y-6 sm:py-10 sm:px-6">
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={category ? `/categoria/${category.slug}` : '/catalogo'}
        noindex={!!q}
      />
      <div className="space-y-2">
        <h1 className="type-page break-words">{title}</h1>
        {!loading && (
          <p className="font-mono text-xs text-ink-mute">
            {results.length} producto{results.length === 1 ? '' : 's'}
          </p>
        )}
      </div>

      <CategoryChips categories={categories} active={slug ?? null} />

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-space-600 px-4 text-sm text-ink-soft">
          <input type="checkbox" className="h-4 w-4 accent-[#1e9bff]" checked={onlyPromo} onChange={(e) => setParam('promo', e.target.checked ? '1' : null)} />
          Solo promociones
        </label>
        <select
          value={sort}
          onChange={(e) => setParam('orden', e.target.value === 'recientes' ? null : e.target.value)}
          className="min-h-11 rounded-xl border border-space-600 bg-space-950 px-4 text-sm text-ink-soft"
          aria-label="Ordenar"
        >
          <option value="recientes">Más recientes</option>
          <option value="precio-asc">Menor precio</option>
          <option value="precio-desc">Mayor precio</option>
          <option value="nombre">Nombre A-Z</option>
        </select>
        {q && (
          <button type="button" className="btn-ghost" onClick={() => setParam('q', null)}>
            Quitar búsqueda
          </button>
        )}
      </div>

      {loading ? (
        <LoadingGrid />
      ) : results.length ? (
        <ProductGrid products={results} />
      ) : (
        <EmptyState title="No encontramos productos con esa búsqueda">
          <p className="text-ink-mute">Prueba con otras palabras o explora otra categoría.</p>
          <Link to="/catalogo" className="btn-primary">Ver todo</Link>
        </EmptyState>
      )}
    </div>
  )
}
