import type { Product } from './types'

const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
export const formatCOP = (n: number) => cop.format(n)

export function slugify(s: string) {
  return s
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function promoActive(p: Pick<Product, 'promo_price' | 'promo_ends_at'>) {
  return p.promo_price != null && (!p.promo_ends_at || new Date(p.promo_ends_at) > new Date())
}

export function discountPct(p: Pick<Product, 'price' | 'promo_price'>) {
  if (p.promo_price == null || p.price <= 0) return 0
  return Math.round((1 - p.promo_price / p.price) * 100)
}
