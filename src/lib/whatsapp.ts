import type { CartItem } from './types'
import { formatCOP } from './format'

export interface CustomerInfo {
  name: string
  city: string
  address: string
  notes: string
}

export function buildOrderMessage(items: CartItem[], customer: CustomerInfo, storeName: string) {
  const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
  const lines = [
    `¡Hola ${storeName}! 🚀 Quiero hacer este pedido:`,
    '',
    ...items.map(
      (i) =>
        `• ${i.quantity} x ${i.name} — ${formatCOP(i.unitPrice)} c/u = ${formatCOP(i.unitPrice * i.quantity)}`,
    ),
    '',
    `*Total: ${formatCOP(total)}*`,
  ]
  const data = [
    customer.name && `Nombre: ${customer.name}`,
    customer.city && `Ciudad: ${customer.city}`,
    customer.address && `Dirección: ${customer.address}`,
    customer.notes && `Notas: ${customer.notes}`,
  ].filter(Boolean)
  if (data.length) lines.push('', ...(data as string[]))
  return lines.join('\n')
}

export function whatsappUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
