import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Category } from '../lib/types'
import { slugify } from '../lib/format'
import { useToast } from '../components/Toast'
import { ChevronDownIcon, ChevronUpIcon, CloseIcon } from '../components/Icons'
import { CATEGORY_ICONS, CategoryIcon, isCategoryIconKey, resolveCategoryIcon, type CategoryIconKey } from '../lib/categoryIcons'

/** Selector de icono: '' = automático (se deduce del nombre). */
function IconPicker({ value, name, onChange }: { value: string; name: string; onChange: (v: string) => void }) {
  const auto = resolveCategoryIcon(null, name)
  const keys = Object.keys(CATEGORY_ICONS) as CategoryIconKey[]
  const cell = (on: boolean) =>
    `flex h-9 w-9 items-center justify-center rounded-lg border transition ${on ? 'border-star-400 bg-star-400/15 text-star-ink' : 'border-space-700 text-ink-mute hover:border-ink-mute hover:text-ink'}`
  return (
    <div className="w-full space-y-1.5">
      <p className="text-xs text-ink-mute">Icono {value ? `· ${CATEGORY_ICONS[value as CategoryIconKey]?.label ?? ''}` : '· automático según el nombre'}</p>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Icono de la categoría">
        <button type="button" role="radio" aria-checked={!value} title="Automático" className={`${cell(!value)} w-auto px-2 text-xs`} onClick={() => onChange('')}>
          <CategoryIcon icon={auto} className="mr-1" />Auto
        </button>
        {keys.map(k => (
          <button type="button" key={k} role="radio" aria-checked={value === k} title={CATEGORY_ICONS[k].label} aria-label={CATEGORY_ICONS[k].label}
            className={cell(value === k)} onClick={() => onChange(k)}>
            <CategoryIcon icon={k} />
          </button>
        ))}
      </div>
    </div>
  )
}

type Row = Category & { count: number }

export function Categories() {
  const [rows, setRows] = useState<Row[]>([])
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState({ name: '', icon: '' })
  const toast = useToast()

  async function load() {
    const [c, p] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order').order('name'),
      supabase.from('products').select('category_id'),
    ])
    const counts: Record<string, number> = {}
    for (const r of (p.data ?? []) as { category_id: string | null }[]) if (r.category_id) counts[r.category_id] = (counts[r.category_id] ?? 0) + 1
    setRows(((c.data as Category[]) ?? []).map(x => ({ ...x, count: counts[x.id] ?? 0 })))
  }
  useEffect(() => { load() }, [])

  const errMsg = (e: { code?: string; message: string }) => e.code === '23505' ? 'Ya existe una categoría con ese nombre' : e.message

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const sort_order = rows.length ? Math.max(...rows.map(r => r.sort_order)) + 1 : 0
    const { error } = await supabase.from('categories').insert({ name: name.trim(), slug: slugify(name), icon: icon.trim() || null, sort_order })
    if (error) return toast(errMsg(error), 'error')
    setName(''); setIcon(''); toast('Categoría creada'); load()
  }

  async function save(id: string) {
    const { error } = await supabase.from('categories').update({ name: draft.name.trim(), slug: slugify(draft.name), icon: draft.icon.trim() || null }).eq('id', id)
    if (error) return toast(errMsg(error), 'error')
    setEditing(null); load()
  }

  async function remove(r: Row) {
    if (!confirm(`¿Eliminar "${r.name}"?${r.count ? ` Sus ${r.count} productos quedarán sin categoría.` : ''}`)) return
    const { error } = await supabase.from('categories').delete().eq('id', r.id)
    if (error) return toast(error.message, 'error')
    toast('Categoría eliminada'); load()
  }

  async function move(i: number, d: -1 | 1) {
    const j = i + d
    if (j < 0 || j >= rows.length) return
    const a = rows[i], b = rows[j]
    await Promise.all([
      supabase.from('categories').update({ sort_order: j }).eq('id', a.id),
      supabase.from('categories').update({ sort_order: i }).eq('id', b.id),
    ])
    // normaliza el resto para que el orden sea estable
    await Promise.all(rows.map((r, k) => k !== i && k !== j && r.sort_order !== k ? supabase.from('categories').update({ sort_order: k }).eq('id', r.id) : null))
    load()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="type-page">Categorías</h1>
        <p className="text-sm text-ink-mute">Organizan el catálogo y los filtros de la tienda. El orden aquí es el orden en la tienda.</p>
      </div>

      <form onSubmit={add} className="glass flex flex-wrap gap-2 p-4">
        <input className="input min-w-0 flex-1" maxLength={80} placeholder="Nueva categoría (ej. Hogar, Tecnología…)" value={name} onChange={e => setName(e.target.value)} />
        <button className="btn-primary">Añadir</button>
        <IconPicker value={icon} name={name} onChange={setIcon} />
      </form>

      <ul className="glass divide-y divide-space-700">
        {rows.length === 0 && <li className="p-6 text-center text-ink-mute">Sin categorías todavía.</li>}
        {rows.map((r, i) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 p-3">
            <div className="flex flex-col">
              <button aria-label="Subir" className="text-xs text-ink-mute hover:text-ink disabled:opacity-20" disabled={i === 0} onClick={() => move(i, -1)}><ChevronUpIcon width={16} height={16} /></button>
              <button aria-label="Bajar" className="text-xs text-ink-mute hover:text-ink disabled:opacity-20" disabled={i === rows.length - 1} onClick={() => move(i, 1)}><ChevronDownIcon width={16} height={16} /></button>
            </div>
            {editing === r.id ? (
              <>
                <input className="input flex-1" maxLength={80} value={draft.name} onChange={e => setDraft(d => ({ ...d, name: e.target.value }))} autoFocus />
                <button className="btn-primary !py-1.5" onClick={() => save(r.id)}>Guardar</button>
                <button className="btn-ghost !py-1.5" aria-label="Cancelar" onClick={() => setEditing(null)}><CloseIcon /></button>
                <IconPicker value={draft.icon} name={draft.name} onChange={v => setDraft(d => ({ ...d, icon: v }))} />
              </>
            ) : (
              <>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-space-800 text-star-ink"><CategoryIcon icon={r.icon} name={r.name} slug={r.slug} width={20} height={20} /></span>
                <div className="min-w-0 flex-1 basis-40">
                  <p className="font-medium leading-snug">{r.name}</p>
                  <p className="text-xs text-ink-mute">{r.count} producto{r.count === 1 ? '' : 's'}</p>
                </div>
                <div className="ml-auto flex gap-2">
                  <button className="btn-ghost !py-1.5" onClick={() => { setEditing(r.id); setDraft({ name: r.name, icon: isCategoryIconKey(r.icon) ? r.icon : '' }) }}>Editar</button>
                  <button className="btn-danger !py-1.5" onClick={() => remove(r)}>Eliminar</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
