import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Category, Product } from '../lib/types'
import { discountPct, formatCOP, promoActive } from '../lib/format'
import { useToast } from '../components/Toast'
import { SearchIcon, SparkIcon, StarIcon, VideoIcon } from '../components/Icons'

type StatusFilter = 'all' | 'active' | 'discontinued'

export function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [status, setStatus] = useState<StatusFilter>('active')
  const [onlyPromo, setOnlyPromo] = useState(false)
  const toast = useToast()

  async function load() {
    setLoading(true)
    const [p, c] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order').order('name'),
    ])
    if (p.error) toast(p.error.message, 'error')
    setProducts((p.data as Product[]) ?? [])
    setCategories((c.data as Category[]) ?? [])
    setLoading(false)
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [])

  const catName = useMemo(() => Object.fromEntries(categories.map(c => [c.id, `${c.icon ?? ''} ${c.name}`.trim()])), [categories])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return products.filter(p =>
      (status === 'all' || p.status === status) &&
      (cat === 'all' || (cat === 'none' ? !p.category_id : p.category_id === cat)) &&
      (!onlyPromo || promoActive(p)) &&
      (!term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)))
  }, [products, q, cat, status, onlyPromo])

  const counts = useMemo(() => ({
    active: products.filter(p => p.status === 'active').length,
    discontinued: products.filter(p => p.status === 'discontinued').length,
    promo: products.filter(p => p.status === 'active' && promoActive(p)).length,
  }), [products])

  async function toggleStatus(p: Product) {
    const next = p.status === 'active' ? 'discontinued' : 'active'
    const { error } = await supabase.from('products').update({ status: next }).eq('id', p.id)
    if (error) return toast(error.message, 'error')
    setProducts(list => list.map(x => x.id === p.id ? { ...x, status: next } : x))
    toast(next === 'active' ? `"${p.name}" vuelve a la tienda` : `"${p.name}" descontinuado`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="type-page">Productos</h1>
          <p className="text-sm text-ink-mute">
            {counts.active} activos · {counts.discontinued} descontinuados · {counts.promo} en promoción
          </p>
        </div>
        <Link to="/productos/nuevo" className="btn-primary">+ Nuevo producto</Link>
      </div>

      <div className="glass grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input className="input !pl-10" placeholder="Buscar por nombre o descripción…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar" />
        </div>
        <select className="input" value={cat} onChange={e => setCat(e.target.value)} aria-label="Categoría">
          <option value="all">Todas las categorías</option>
          <option value="none">Sin categoría</option>
          {categories.map(c => <option key={c.id} value={c.id}>{catName[c.id]}</option>)}
        </select>
        <select className="input" value={status} onChange={e => setStatus(e.target.value as StatusFilter)} aria-label="Estado">
          <option value="active">Activos</option>
          <option value="discontinued">Descontinuados</option>
          <option value="all">Todos</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" className="accent-star-500" checked={onlyPromo} onChange={e => setOnlyPromo(e.target.checked)} />
          Solo promos
        </label>
      </div>

      {loading ? (
        <p className="py-16 text-center text-ink-mute"><span className="animate-pulse">Escaneando la galaxia…</span></p>
      ) : filtered.length === 0 ? (
        <div className="glass py-16 text-center">
          <SparkIcon width={40} height={40} className="mx-auto text-star-ink" />
          <p className="mt-2 text-ink-soft">{products.length ? 'Ningún producto coincide con los filtros.' : 'Aún no hay productos.'}</p>
          {!products.length && <Link to="/productos/nuevo" className="btn-primary mt-4">Crear el primero</Link>}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(p => {
            const promo = promoActive(p)
            return (
              <li key={p.id} className={`glass flex flex-col overflow-hidden transition hover:border-star-400/50 ${p.status === 'discontinued' ? 'opacity-60' : ''}`}>
                <Link to={`/productos/${p.id}`} className="relative block aspect-[4/3] bg-space-800">
                  {p.images[0]
                    ? <img src={p.images[0]} alt="" loading="lazy" className="h-full w-full object-cover" />
                    : <div className="flex h-full items-center justify-center"><img src="/favicon.svg" alt="" className="h-10 w-10 opacity-40" /></div>}
                  <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                    {p.featured && <span className="badge inline-flex items-center gap-1 bg-star-400 text-star-950"><StarIcon width={12} height={12} fill="currentColor" /> Destacado</span>}
                    {promo && <span className="badge bg-star-500 text-star-950">{p.promo_label || `-${discountPct(p)}%`}</span>}
                    {p.videos.length > 0 && <span className="badge inline-flex items-center gap-1 bg-black/60 text-white"><VideoIcon width={12} height={12} /> {p.videos.length}</span>}
                  </div>
                  {p.status === 'discontinued' && <span className="badge absolute right-2 top-2 bg-space-700 text-ink-soft">Descontinuado</span>}
                </Link>
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <p className="text-xs text-ink-mute">{p.category_id ? catName[p.category_id] ?? '—' : 'Sin categoría'}</p>
                  <Link to={`/productos/${p.id}`} className="type-card hover:text-star-ink">{p.name}</Link>
                  <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
                    <span className={`font-mono text-lg font-medium tracking-[-0.02em] ${promo ? 'text-star-ink' : 'text-ink'}`}>{formatCOP(promo ? p.promo_price! : p.price)}</span>
                    {promo && <span className="font-mono text-sm text-ink-mute line-through">{formatCOP(p.price)}</span>}
                    {p.stock != null && <span className="ml-auto text-xs text-ink-mute">Stock: {p.stock}</span>}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Link to={`/productos/${p.id}`} className="btn-ghost flex-1 !py-1.5">Editar</Link>
                    <button className={`${p.status === 'active' ? 'btn-danger' : 'btn-ghost'} flex-1 !py-1.5`} onClick={() => toggleStatus(p)}>
                      {p.status === 'active' ? 'Descontinuar' : 'Reactivar'}
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
