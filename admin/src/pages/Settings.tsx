import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useToast } from '../components/Toast'

export function Settings() {
  const [whatsapp, setWhatsapp] = useState('')
  const [storeName, setStoreName] = useState('PideYa.shop')
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    supabase.from('settings').select('key,value').then(({ data }) => {
      for (const r of (data ?? []) as { key: string; value: string }[]) {
        if (r.key === 'whatsapp_number') setWhatsapp(r.value)
        if (r.key === 'store_name') setStoreName(r.value)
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
    ])
    setSaving(false)
    if (error) return toast(error.message, 'error')
    setWhatsapp(digits)
    toast('Ajustes guardados')
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Ajustes de la tienda</h1>
      <section className="glass space-y-4 p-5">
        <div>
          <label className="label" htmlFor="wa">Número de WhatsApp para pedidos</label>
          <input id="wa" className="input" inputMode="tel" placeholder="573001234567" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} />
          <p className="mt-1 text-xs text-slate-500">Con indicativo de país (57 para Colombia), sin + ni espacios. Aquí llegan los pedidos de la tienda.</p>
          {digits.length >= 10 && (
            <a className="mt-2 inline-block text-xs text-cosmic-400 underline" href={`https://wa.me/${digits}?text=${encodeURIComponent('Prueba desde el panel de PideYa.shop')}`} target="_blank" rel="noreferrer">
              Probar enlace de WhatsApp ↗
            </a>
          )}
        </div>
        <div>
          <label className="label" htmlFor="sn">Nombre de la tienda</label>
          <input id="sn" className="input" value={storeName} onChange={e => setStoreName(e.target.value)} />
        </div>
      </section>
      <button className="btn-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar ajustes'}</button>
    </form>
  )
}
