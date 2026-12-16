import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { MAX_IMAGE_MB, removeMediaByUrl, uploadMedia, validateMedia } from '../lib/storage'
import { BuiltinPaymentLogo } from '../lib/paymentLogos'
import { useToast } from '../components/Toast'
import { CameraIcon, ChevronDownIcon, ChevronUpIcon, SpinnerIcon } from '../components/Icons'

interface Method {
  id: string
  name: string
  detail: string
  logo_url: string | null
  sort_order: number
  active: boolean
}

type Draft = { name: string; detail: string; logo_url: string | null }
const empty: Draft = { name: '', detail: '', logo_url: null }

/** Cuadro blanco con el logo: la foto subida, el SVG incluido o el nombre. Igual que en la tienda. */
function LogoPreview({ name, url, className = '' }: { name: string; url: string | null; className?: string }) {
  return (
    <div className={`flex items-center justify-center overflow-hidden rounded-lg bg-white px-2 ring-1 ring-black/5 ${className}`}>
      {url
        ? <img src={url} alt={name} className="h-full w-full object-contain" />
        : <BuiltinPaymentLogo name={name} className="h-full w-full" fallback={<span className="truncate text-xs font-bold text-[#111726]">{name || 'Logo'}</span>} />}
    </div>
  )
}

/** Selector de una sola imagen para el logo. */
function LogoPicker({ draft, onChange }: { draft: Draft; onChange: (url: string | null) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const toast = useToast()

  async function pick(file: File | undefined) {
    if (!file) return
    const problem = await validateMedia(file, 'images')
    if (problem) return toast(problem, 'error')
    setBusy(true)
    try { onChange(await uploadMedia(file, 'images')) }
    catch (e) { toast(`No se pudo subir el logo: ${(e as Error).message}`, 'error') }
    finally { setBusy(false); if (input.current) input.current.value = '' }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <LogoPreview name={draft.name} url={draft.logo_url} className="h-14 w-32" />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-ghost !py-1.5" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? <SpinnerIcon width={16} height={16} className="animate-spin" /> : <CameraIcon width={16} height={16} />}
          {draft.logo_url ? 'Cambiar logo' : 'Subir logo'}
        </button>
        {draft.logo_url && <button type="button" className="btn-ghost !py-1.5" onClick={() => onChange(null)}>Quitar logo</button>}
      </div>
      <p className="w-full text-xs text-ink-mute">PNG, JPG o WEBP de hasta {MAX_IMAGE_MB} MB. Mejor con fondo blanco o transparente. Se muestra sobre un cuadro blanco.</p>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => pick(e.target.files?.[0])} />
    </div>
  )
}

function MethodFields({ draft, setDraft }: { draft: Draft; setDraft: (d: Draft) => void }) {
  return (
    <div className="space-y-3">
      <div>
        <label className="label" htmlFor="pm-name">Nombre</label>
        <input id="pm-name" className="input" maxLength={60} required placeholder="Ej. Daviplata, Efectivo contra entrega…" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
      </div>
      <div>
        <label className="label" htmlFor="pm-detail">Cómo se paga (opcional)</label>
        <input id="pm-detail" className="input" maxLength={200} placeholder="Ej. Pagas desde la app con tu número de celular." value={draft.detail} onChange={e => setDraft({ ...draft, detail: e.target.value })} />
      </div>
      <div>
        <span className="label">Logo</span>
        <LogoPicker draft={draft} onChange={url => setDraft({ ...draft, logo_url: url })} />
      </div>
    </div>
  )
}

export function PaymentMethods() {
  const [rows, setRows] = useState<Method[]>([])
  const [loaded, setLoaded] = useState(false)
  const [draft, setDraft] = useState<Draft>(empty)
  const [editing, setEditing] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<Draft>(empty)
  const toast = useToast()

  async function load() {
    const { data, error } = await supabase.from('payment_methods').select('*').order('sort_order').order('created_at')
    if (error) toast('No se pudieron cargar los medios de pago', 'error')
    setRows((data as Method[]) ?? [])
    setLoaded(true)
  }
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!draft.name.trim()) return
    const sort_order = rows.length ? Math.max(...rows.map(r => r.sort_order)) + 1 : 0
    const { error } = await supabase.from('payment_methods').insert({ name: draft.name.trim(), detail: draft.detail.trim(), logo_url: draft.logo_url, sort_order })
    if (error) return toast(error.message, 'error')
    setDraft(empty); toast('Medio de pago añadido. Ya se ve en la tienda.'); load()
  }

  async function save(r: Method) {
    if (!editDraft.name.trim()) return
    const { error } = await supabase.from('payment_methods').update({ name: editDraft.name.trim(), detail: editDraft.detail.trim(), logo_url: editDraft.logo_url }).eq('id', r.id)
    if (error) return toast(error.message, 'error')
    if (r.logo_url && r.logo_url !== editDraft.logo_url) await removeMediaByUrl(r.logo_url)
    setEditing(null); toast('Cambios guardados'); load()
  }

  async function toggle(r: Method) {
    const { error } = await supabase.from('payment_methods').update({ active: !r.active }).eq('id', r.id)
    if (error) return toast(error.message, 'error')
    toast(r.active ? `${r.name} ya no se muestra en la tienda` : `${r.name} vuelve a mostrarse en la tienda`); load()
  }

  async function remove(r: Method) {
    if (!confirm(`¿Eliminar "${r.name}"? Dejará de verse en la tienda.`)) return
    const { error } = await supabase.from('payment_methods').delete().eq('id', r.id)
    if (error) return toast(error.message, 'error')
    if (r.logo_url) await removeMediaByUrl(r.logo_url)
    toast('Medio de pago eliminado'); load()
  }

  async function move(i: number, d: -1 | 1) {
    const j = i + d
    if (j < 0 || j >= rows.length) return
    const next = [...rows];[next[i], next[j]] = [next[j], next[i]]
    setRows(next)
    await Promise.all(next.map((r, k) => r.sort_order !== k ? supabase.from('payment_methods').update({ sort_order: k }).eq('id', r.id) : null))
    load()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="type-page">Medios de pago</h1>
        <p className="text-sm text-ink-mute">Los que añadas aquí aparecen en la portada, en el carrito antes de enviar el pedido y en el pie de página. El orden aquí es el orden en la tienda.</p>
      </div>

      <form onSubmit={add} className="glass space-y-4 p-4">
        <h2 className="font-display text-lg font-semibold">Añadir medio de pago</h2>
        <MethodFields draft={draft} setDraft={setDraft} />
        <button className="btn-primary">Añadir</button>
      </form>

      <ul className="glass divide-y divide-space-700">
        {loaded && rows.length === 0 && <li className="p-6 text-center text-ink-mute">Aún no hay medios de pago. La tienda no mostrará la sección hasta que añadas uno.</li>}
        {rows.map((r, i) => (
          <li key={r.id} className="p-3">
            {editing === r.id ? (
              <div className="space-y-3">
                <MethodFields draft={editDraft} setDraft={setEditDraft} />
                <div className="flex gap-2">
                  <button className="btn-primary !py-1.5" onClick={() => save(r)}>Guardar</button>
                  <button className="btn-ghost !py-1.5" onClick={() => setEditing(null)}>Cancelar</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-col">
                  <button aria-label="Subir" className="text-ink-mute hover:text-ink disabled:opacity-20" disabled={i === 0} onClick={() => move(i, -1)}><ChevronUpIcon width={16} height={16} /></button>
                  <button aria-label="Bajar" className="text-ink-mute hover:text-ink disabled:opacity-20" disabled={i === rows.length - 1} onClick={() => move(i, 1)}><ChevronDownIcon width={16} height={16} /></button>
                </div>
                <LogoPreview name={r.name} url={r.logo_url} className={`h-10 w-24 ${r.active ? '' : 'opacity-40'}`} />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="font-medium leading-snug">{r.name} {!r.active && <span className="badge ml-1 bg-space-700 text-ink-mute">Oculto</span>}</p>
                  {r.detail && <p className="truncate text-xs text-ink-mute">{r.detail}</p>}
                </div>
                <div className="ml-auto flex flex-wrap gap-2">
                  <button className="btn-ghost !py-1.5" onClick={() => { setEditing(r.id); setEditDraft({ name: r.name, detail: r.detail, logo_url: r.logo_url }) }}>Editar</button>
                  <button className="btn-ghost !py-1.5" onClick={() => toggle(r)}>{r.active ? 'Ocultar' : 'Mostrar'}</button>
                  <button className="btn-danger !py-1.5" onClick={() => remove(r)}>Eliminar</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
