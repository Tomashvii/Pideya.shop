import type { Product } from './types'

/**
 * Actividad de ventas para la sección "Ventas en tiempo real".
 * Hoy se genera en el navegador con productos reales del catálogo y compradores de ejemplo.
 * Cuando haya una tabla de pedidos en Supabase, basta con reemplazar `randomSale` por datos reales.
 */
export interface LiveSale {
  id: string
  buyer: string
  city: string
  product: Product
  quantity: number
  at: number
}

const firstNames = [
  'Valentina', 'Santiago', 'Mariana', 'Sebastián', 'Daniela', 'Juan David', 'Camila', 'Andrés',
  'Laura', 'Mateo', 'Sofía', 'Felipe', 'Isabella', 'Carlos', 'Natalia', 'Alejandro', 'Paula',
  'Julián', 'Manuela', 'Nicolás', 'Gabriela', 'Esteban', 'Luisa', 'Samuel', 'Catalina', 'Diego',
]
const lastInitials = 'ABCDGHJLMOPRSTV'
const cities = [
  'Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Bucaramanga', 'Pereira', 'Manizales',
  'Cúcuta', 'Ibagué', 'Santa Marta', 'Villavicencio', 'Pasto', 'Armenia', 'Neiva', 'Montería',
]

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]

let seq = 0
export function randomSale(products: Product[], at = Date.now()): LiveSale | null {
  const pool = products.filter((p) => p.stock !== 0)
  if (pool.length === 0) return null
  // Las ofertas y destacados salen un poco más seguido, como pasaría en la vida real.
  const weighted = pool.flatMap((p) => (p.promo_active || p.featured ? [p, p] : [p]))
  return {
    id: `s${++seq}-${at}`,
    buyer: `${pick(firstNames)} ${pick(lastInitials.split(''))}.`,
    city: pick(cities),
    product: pick(weighted),
    quantity: Math.random() < 0.8 ? 1 : 2,
    at,
  }
}

/** Primeras ventas al cargar: repartidas en la última hora. */
export function initialSales(products: Product[], count = 5): LiveSale[] {
  const now = Date.now()
  const minutes = [1, 4, 9, 17, 26, 38, 52].slice(0, count)
  return minutes.map((m) => randomSale(products, now - m * 60_000 - Math.floor(Math.random() * 50_000))).filter((s): s is LiveSale => !!s)
}

/** Pedidos del día: crece con la hora para que la cifra sea creíble a cualquier hora. */
export function ordersToday(date = new Date()): number {
  const minutes = date.getHours() * 60 + date.getMinutes()
  const daySeed = date.getDate() * 7 + date.getMonth() * 3
  return 6 + (daySeed % 9) + Math.floor(minutes / 14)
}

export function timeAgo(at: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - at) / 1000))
  if (s < 45) return 'hace unos segundos'
  const m = Math.round(s / 60)
  if (m < 60) return m === 1 ? 'hace 1 minuto' : `hace ${m} minutos`
  const h = Math.round(m / 60)
  return h === 1 ? 'hace 1 hora' : `hace ${h} horas`
}
