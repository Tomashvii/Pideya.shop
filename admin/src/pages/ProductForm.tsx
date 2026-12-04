import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Category, Product, ProductInput } from '../lib/types'
import { formatCOP, slugify } from '../lib/format'
import { removeMediaByUrl } from '../lib/storage'
import { MediaUploader } from '../components/MediaUploader'
import { useToast } from '../components/Toast'
import { CameraIcon, StarIcon, TagIcon, VideoIcon } from '../components/Icons'

const empty: ProductInput = {
  name: '', slug: '', description: '', price: 0,
  promo_price: null, promo_label: null, promo_ends_at: null,
  category_id: null, images: [], videos: [], status: 'active', featured: false, stock: null,
}

type PromoMode = 'none' | 'percent' | 'price'

// ISO <-> valor de <input type="datetime-local"> en hora local
const toLocalInput = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function ProductForm() {
  const { id } = useParams()
  const isNew = !id
  const nav = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState<ProductInput>(empty)
  const [original, setOriginal] = useState<Product | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [slugTouched, setSlugTouched] = useState(false)
  const [promoMode, setPromoMode] = useState<PromoMode>('none')
  const [percent, setPercent] = useState(10)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('categories').select('*').order('sort_order').order('name')
      .then(({ data }) => setCategories((data as Category[]) ?? []))
    if (isNew) return
    supabase.from('products').select('*').eq('id', id).single().then(({ data, error }) => {
      if (error || !data) { toast('Producto no encontrado', 'error'); nav('/productos'); return }
      const p = data as Product
      setOriginal(p)
      const { id: _id, created_at: _c, updated_at: _u, ...rest } = p
      void _id; void _c; void _u
      setForm(rest)
      setSlugTouched(true)
      if (p.promo_price != null) {
        setPromoMode('price')
        setPercent(Math.max(1, Math.round((1 - p.promo_price / (p.price || 1)) * 100)))
      }
      setLoading(false)
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setForm(f => ({ ...f, [k]: v }))

  const promoPrice: number | null =
    promoMode === 'none' ? null
      : promoMode === 'percent' ? Math.round(form.price * (1 - percent / 100))
        : form.promo_price

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (promoPrice != null && promoPrice >= form.price) return toast('El precio de promoción debe ser menor que el precio normal', 'error')
    setSaving(true)
    const payload: ProductInput = {
      ...form,
      name: form.name.trim(),
      slug: slugify(form.slug || form.name),
      promo_price: promoPrice,
      promo_label: promoMode === 'none' ? null : (form.promo_label?.trim() || null),
      promo_ends_at: promoMode === 'none' ? null : form.promo_ends_at,
    }
    const res = isNew
      ? await supabase.from('products').insert(payload).select('id').single()
      : await supabase.from('products').update(payload).eq('id', id).select('id').single()
    setSaving(false)
    if (res.error) {
      return toast(res.error.code === '23505' ? 'Ya existe un producto con esa URL (slug). Cámbiala.' : res.error.message, 'error')
    }
    // Limpia del Storage los archivos que se quitaron del producto
    if (original) {
      const kept = new Set([...payload.images, ...payload.videos])
      ;[...original.images, ...original.videos].filter(u => !kept.has(u)).forEach(u => removeMediaByUrl(u))
    }
    toast(isNew ? 'Producto creado' : 'Cambios guardados')
    nav('/productos')
  }

  async function destroy() {
    if (!original) return
    if (!confirm(`¿Eliminar "${original.name}" para siempre? Si solo quieres ocultarlo, usa "Descontinuar".`)) return
    const { error } = await supabase.from('products').delete().eq('id', original.id)
    if (error) return toast(error.message, 'error')
    ;[...original.images, ...original.videos].forEach(u => removeMediaByUrl(u))
    toast('Producto eliminado')
    nav('/productos')
  }

  if (loading) return <p className="py-16 text-center text-ink-mute animate-pulse">Cargando…</p>

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <Link to="/productos" className="text-sm text-ink-mute hover:text-ink">← Productos</Link>
          <h1 className="type-page">{isNew ? 'Nuevo producto' : 'Editar producto'}</h1>
        </div>
        <div className="flex gap-2">
          <Link to="/productos" className="btn-ghost">Cancelar</Link>
          <button className="btn-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <section className="glass space-y-4 p-5">
            <div>
              <label className="label" htmlFor="name">Nombre *</label>
              <input id="name" className="input" required maxLength={140} value={form.name}
                onChange={e => { set('name', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)) }} />
            </div>
            <div>
              <label className="label" htmlFor="slug">URL en la tienda</label>
              <div className="flex items-center gap-1 text-sm">
                <span className="text-ink-mute">/producto/</span>
                <input id="slug" className="input" maxLength={160} value={form.slug} onChange={e => { setSlugTouched(true); set('slug', e.target.value) }} />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="desc">Descripción</label>
              <textarea id="desc" className="input min-h-32" maxLength={5000} value={form.description} onChange={e => set('description', e.target.value)}
                placeholder="Materiales, tallas, medidas, qué incluye…" />
            </div>
          </section>

          <section className="glass space-y-3 p-5">
            <h2 className="type-card"><CameraIcon className="mr-1.5 inline-block align-[-3px] text-star-ink" />Fotos <span className="mt-0.5 block font-sans text-xs font-normal tracking-normal text-ink-mute sm:ml-1 sm:inline">— la primera es la portada</span></h2>
            <MediaUploader kind="images" value={form.images} onChange={v => set('images', v)} />
          </section>

          <section className="glass space-y-3 p-5">
            <h2 className="type-card"><VideoIcon className="mr-1.5 inline-block align-[-3px] text-star-ink" />Videos cortos <span className="mt-0.5 block font-sans text-xs font-normal tracking-normal text-ink-mute sm:ml-1 sm:inline">— MP4/WebM, idealmente menos de 30 s</span></h2>
            <MediaUploader kind="videos" value={form.videos} onChange={v => set('videos', v)} />
          </section>
        </div>

        <div className="space-y-6">
          <section className="glass space-y-4 p-5">
            <div>
              <label className="label" htmlFor="price">Precio (COP) *</label>
              <input id="price" className="input" type="number" min={0} step={100} required value={form.price || ''}
                onChange={e => set('price', Number(e.target.value))} />
            </div>
            <div>
              <label className="label" htmlFor="cat">Categoría</label>
              <select id="cat" className="input" value={form.category_id ?? ''} onChange={e => set('category_id', e.target.value || null)}>
                <option value="">Sin categoría</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
              {categories.length === 0 && <Link to="/categorias" className="mt-1 block text-xs text-ice-300 underline">Crea categorías primero</Link>}
            </div>
            <div>
              <label className="label" htmlFor="stock">Stock <span className="normal-case text-ink-mute">(vacío = no controlar)</span></label>
              <input id="stock" className="input" type="number" min={0} value={form.stock ?? ''}
                onChange={e => set('stock', e.target.value === '' ? null : Number(e.target.value))} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="accent-star-500" checked={form.featured} onChange={e => set('featured', e.target.checked)} />
              <StarIcon width={16} height={16} className="text-star-ink" /> Destacar en la portada
            </label>
            <div>
              <span className="label">Estado</span>
              <div className="grid grid-cols-2 gap-2">
                {(['active', 'discontinued'] as const).map(s => (
                  <button type="button" key={s} onClick={() => set('status', s)}
                    className={`btn !py-1.5 border ${form.status === s ? (s === 'active' ? 'border-ok bg-ok/15 text-ok' : 'border-ink-mute bg-ink-mute/20') : 'border-space-700 text-ink-mute'}`}>
                    {s === 'active' ? 'Activo' : 'Descontinuado'}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="glass space-y-4 p-5">
            <h2 className="type-card"><TagIcon className="mr-1.5 inline-block align-[-3px] text-star-ink" />Promoción</h2>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-space-800 p-1 text-xs">
              {([['none', 'Ninguna'], ['percent', '% Desc.'], ['price', 'Precio esp.']] as const).map(([m, l]) => (
                <button type="button" key={m} onClick={() => {
                  setPromoMode(m)
                  if (m === 'price' && form.promo_price == null) set('promo_price', Math.round(form.price * 0.9))
                }}
                  className={`rounded-lg py-1.5 transition ${promoMode === m ? 'bg-star-500 text-star-950' : 'text-ink-mute'}`}>{l}</button>
              ))}
            </div>
            {promoMode === 'percent' && (
              <div>
                <label className="label" htmlFor="pct">Descuento (%)</label>
                <input id="pct" className="input" type="number" min={1} max={99} value={percent} onChange={e => setPercent(Number(e.target.value))} />
              </div>
            )}
            {promoMode === 'price' && (
              <div>
                <label className="label" htmlFor="pp">Precio especial (COP)</label>
                <input id="pp" className="input" type="number" min={0} step={100} value={form.promo_price ?? ''}
                  onChange={e => set('promo_price', e.target.value === '' ? null : Number(e.target.value))} />
              </div>
            )}
            {promoMode !== 'none' && <>
              <div>
                <label className="label" htmlFor="pl">Etiqueta <span className="normal-case text-ink-mute">(opcional)</span></label>
                <input id="pl" className="input" maxLength={24} placeholder="Ej: Black Friday, 2x1" value={form.promo_label ?? ''}
                  onChange={e => set('promo_label', e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="pe">Termina <span className="normal-case text-ink-mute">(vacío = sin fecha)</span></label>
                <input id="pe" className="input" type="datetime-local" value={toLocalInput(form.promo_ends_at)}
                  onChange={e => set('promo_ends_at', e.target.value ? new Date(e.target.value).toISOString() : null)} />
              </div>
              {form.price > 0 && promoPrice != null && (
                <p className="rounded-xl bg-star-500/10 p-3 text-sm">
                  Precio en tienda: <b className="font-mono font-medium text-star-ink">{formatCOP(promoPrice)}</b>{' '}
                  <span className="font-mono text-ink-mute line-through">{formatCOP(form.price)}</span>
                </p>
              )}
            </>}
          </section>

          {!isNew && (
            <button type="button" className="btn-danger w-full" onClick={destroy}>Eliminar definitivamente</button>
          )}
        </div>
      </div>
    </form>
  )
}
