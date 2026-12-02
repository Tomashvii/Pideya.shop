const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

export const formatCOP = (value: number) => cop.format(Math.round(value))

/** Porcentaje de descuento redondeado (p.ej. 20 para -20%). */
export const discountPercent = (price: number, finalPrice: number) =>
  price > 0 ? Math.round((1 - finalPrice / price) * 100) : 0

/** Normaliza texto para búsquedas sin tildes ni mayúsculas. */
export const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
