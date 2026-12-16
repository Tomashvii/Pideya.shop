import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/** Medio de pago que el admin gestiona en "Medios de pago" (tabla payment_methods). */
export interface PaymentMethod {
  id: string
  name: string
  detail: string
  logo_url: string | null
}

/** Los de siempre: se usan en el modo demo o si la tabla aún no existe o no responde. */
export const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'breb', name: 'Bre-B', detail: 'Transferencia inmediata con tu llave, desde cualquier banco o billetera.', logo_url: null },
  { id: 'nequi', name: 'Nequi', detail: 'Pagas desde la app en segundos, a cualquier hora.', logo_url: null },
  { id: 'bancolombia', name: 'Bancolombia', detail: 'Transferencia a cuenta o pago con código QR.', logo_url: null },
]

// Una sola consulta por visita, compartida por portada, carrito y pie de página.
let cache: Promise<PaymentMethod[]> | null = null

function load(): Promise<PaymentMethod[]> {
  if (!supabase) return Promise.resolve(DEFAULT_PAYMENT_METHODS)
  cache ??= Promise.resolve(
    supabase
      .from('payment_methods')
      .select('id,name,detail,logo_url')
      .eq('active', true)
      .order('sort_order')
      .order('created_at'),
  ).then(({ data, error }) => (error ? DEFAULT_PAYMENT_METHODS : ((data ?? []) as PaymentMethod[])))
  return cache
}

export function usePaymentMethods(): PaymentMethod[] | null {
  const [methods, setMethods] = useState<PaymentMethod[] | null>(null)
  useEffect(() => {
    let alive = true
    load().then((m) => alive && setMethods(m))
    return () => {
      alive = false
    }
  }, [])
  return methods
}
