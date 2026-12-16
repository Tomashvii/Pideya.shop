import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

/** Total en el modo demo, para que la versión de muestra se vea con movimiento. */
const DEMO_TOTAL = 128

/**
 * Total de ventas confirmadas, en tiempo real.
 * Sube cuando el admin pulsa "+1 venta" en el panel (tabla sales_counter + Supabase Realtime).
 */
function useSalesTotal() {
  const [total, setTotal] = useState<number | null>(supabase ? null : DEMO_TOTAL)

  useEffect(() => {
    const client = supabase
    if (!client) return
    let alive = true
    const load = () =>
      client
        .from('sales_counter')
        .select('total')
        .eq('id', 1)
        .maybeSingle()
        .then(({ data }) => {
          if (alive && data) setTotal(Number(data.total))
        })
    load()
    const channel = client
      .channel('sales-counter')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'sales_counter' }, (payload) => {
        const next = Number((payload.new as { total?: number }).total)
        if (!Number.isNaN(next)) setTotal(next)
      })
      .subscribe()
    // Al volver a la pestaña, por si se perdió algún cambio mientras estaba oculta.
    const onVisible = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', onVisible)
      void client.removeChannel(channel)
    }
  }, [])

  return total
}

/** Cuenta de uno en uno hasta el valor nuevo, para que se note cuando sube. */
function useCountUp(target: number | null) {
  const [shown, setShown] = useState(target)
  const [bump, setBump] = useState(false)
  const first = useRef(true)

  useEffect(() => {
    if (target == null) return
    if (first.current || shown == null) {
      first.current = false
      setShown(target)
      return
    }
    if (shown === target) return
    setBump(true)
    const t = window.setTimeout(() => setShown((n) => (n == null ? target : n + Math.sign(target - n))), 90)
    return () => window.clearTimeout(t)
  }, [target, shown])

  useEffect(() => {
    if (!bump) return
    const t = window.setTimeout(() => setBump(false), 700)
    return () => window.clearTimeout(t)
  }, [bump, shown])

  return { shown, bump }
}

export function SalesCounter({ className = '' }: { className?: string }) {
  const total = useSalesTotal()
  const { shown, bump } = useCountUp(total)
  if (shown == null || shown <= 0) return null

  return (
    <p
      className={`inline-flex items-center gap-2.5 rounded-full border border-space-600 bg-space-900/80 py-1.5 pl-3 pr-4 text-sm text-ink-soft backdrop-blur-md ${className}`}
      aria-live="polite"
    >
      <span className="relative flex h-2.5 w-2.5" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-60" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-whatsapp" />
      </span>
      <span>
        <span
          className={`inline-block font-mono font-medium tabular-nums text-ink transition-transform duration-300 ${bump ? 'scale-125 text-star-ink' : ''}`}
        >
          {shown.toLocaleString('es-CO')}
        </span>{' '}
        {shown === 1 ? 'venta confirmada' : 'ventas confirmadas'}
      </span>
    </p>
  )
}
