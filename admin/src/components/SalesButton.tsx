import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useToast } from './Toast'

/**
 * Contador de ventas confirmadas. El admin pulsa "+1 venta" cuando confirma una venta por
 * WhatsApp y la tienda lo muestra al instante. "Deshacer" aparece unos segundos por si fue un error.
 */
export function SalesButton() {
  const toast = useToast()
  const [total, setTotal] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [canUndo, setCanUndo] = useState(false)

  useEffect(() => {
    supabase.from('sales_counter').select('total').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) setTotal(Number(data.total))
    })
  }, [])

  useEffect(() => {
    if (!canUndo) return
    const t = window.setTimeout(() => setCanUndo(false), 10_000)
    return () => window.clearTimeout(t)
  }, [canUndo, total])

  async function change(delta: 1 | -1) {
    setBusy(true)
    const { data, error } = await supabase.rpc('add_sale', { delta })
    setBusy(false)
    if (error) {
      toast('No se pudo actualizar el contador de ventas. Intenta de nuevo.', 'error')
      return
    }
    setTotal(Number(data))
    setCanUndo(delta === 1)
    toast(delta === 1 ? `Venta registrada. Total: ${data}` : `Venta descontada. Total: ${data}`)
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-sm text-ink-mute lg:inline" title="Ventas confirmadas que ve la tienda">
        Ventas <b className="font-mono text-ink">{total ?? '–'}</b>
      </span>
      {canUndo && (
        <button className="btn-ghost !py-1.5" onClick={() => change(-1)} disabled={busy}>
          Deshacer
        </button>
      )}
      <button
        className="btn-primary !py-1.5"
        onClick={() => change(1)}
        disabled={busy || total == null}
        title="Pulsa cuando confirmes una venta por WhatsApp"
      >
        +1 venta{total != null && <span className="font-mono lg:hidden"> ({total})</span>}
      </button>
    </div>
  )
}
