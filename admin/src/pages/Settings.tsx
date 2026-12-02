import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useToast } from '../components/Toast'
import { MAX_VIDEO_MB, uploadMedia } from '../lib/storage'

export function Settings() {
  const [whatsapp, setWhatsapp] = useState('')
  const [storeName, setStoreName] = useState('PideYa.shop')
  const [heroVideo, setHeroVideo] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    supabase.from('settings').select('key,value').then(({ data }) => {
      for (const r of (data ?? []) as { key: string; value: string }[]) {
        if (r.key === 'whatsapp_number') setWhatsapp(r.value)
        if (r.key === 'store_name') setStoreName(r.value)
        if (r.key === 'hero_video') setHeroVideo(r.value)
      }
    })
  }, [])

  const digits = whatsapp.replace(/\D/g, '')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (digits.length < 10) return toast('Escribe el número con indicativo de país, ej. 573001234567', 'error')
    setSaving(true)
    const { error } = await supabase.from('settings').upsert([
      { key: 'whatsapp_number', value: digits },
      { key: 'store_name', value: storeName.trim() || 'PideYa.shop' },
      { key: 'hero_video', value: heroVideo.trim() },
    ])
    setSaving(false)
    if (error) return toast(error.message, 'error')
    setWhatsapp(digits)
    toast('Ajustes guardados')
  }

  async function onVideo(file?: File) {
    if (!file) return
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) return toast(`El video pesa más de ${MAX_VIDEO_MB} MB`, 'error')
    setUploading(true)
    try {
      setHeroVideo(await uploadMedia(file, 'videos'))
      toast('Video subido. Guarda los ajustes para publicarlo.')
    } catch (err) {
      toast((err as Error).message, 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Ajustes de la tienda</h1>
      <section className="glass space-y-4 p-5">
        <div>
          <label className="label" htmlFor="wa">Número de WhatsApp para pedidos</label>
          <input id="wa" className="input" inputMode="tel" placeholder="573001234567" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} />
          <p className="mt-1 text-xs text-ink-mute">Con indicativo de país (57 para Colombia), sin + ni espacios. Aquí llegan los pedidos de la tienda.</p>
          {digits.length >= 10 && (
            <a className="mt-2 inline-block text-xs text-ice-300 underline" href={`https://wa.me/${digits}?text=${encodeURIComponent('Prueba desde el panel de PideYa.shop')}`} target="_blank" rel="noreferrer">
              Probar enlace de WhatsApp ↗
            </a>
          )}
        </div>
        <div>
          <label className="label" htmlFor="sn">Nombre de la tienda</label>
          <input id="sn" className="input" value={storeName} onChange={e => setStoreName(e.target.value)} />
        </div>
      </section>
      <section className="glass space-y-4 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold">Fondo de la portada</h2>
          <p className="mt-1 text-sm text-ink-mute">
            Sin video, la portada muestra una galaxia animada. Si subes un video corto (MP4, 5 a 15 s, sin sonido, menos de 8 MB idealmente), se reproduce en bucle detrás del título.
          </p>
        </div>
        {heroVideo && (
          <video src={heroVideo} className="aspect-video w-full rounded-xl border border-space-700 object-cover" muted loop autoPlay playsInline />
        )}
        <div className="flex flex-wrap gap-2">
          <label className={`btn-ghost ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
            {uploading ? 'Subiendo…' : heroVideo ? 'Cambiar video' : 'Subir video'}
            <input type="file" accept="video/mp4,video/webm" className="sr-only" onChange={e => onVideo(e.target.files?.[0])} />
          </label>
          {heroVideo && <button type="button" className="btn-danger" onClick={() => setHeroVideo('')}>Quitar video</button>}
        </div>
      </section>
      <button className="btn-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar ajustes'}</button>
    </form>
  )
}
