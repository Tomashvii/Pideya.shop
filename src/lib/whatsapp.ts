import type { CartItem } from './types'
import { formatCOP } from './format'

export interface CustomerInfo {
  name: string
  city: string
  address: string
  notes: string
}

const LINE = '━━━━━━━━━━━━━━━━'

/**
 * Arma el "recibo" que el cliente envía por WhatsApp.
 * A diferencia de la web (iconos SVG sobrios), aquí sí usamos emojis para que el mensaje
 * se lea cálido y fácil de seguir en el chat. Deja claro que el siguiente paso es
 * confirmar el pedido y que el pago viene después.
 */
export function buildOrderMessage(
  items: Pick<CartItem, 'name' | 'unitPrice' | 'quantity'>[],
  customer: Partial<CustomerInfo>,
  storeName: string,
  link?: string,
) {
  const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
  const units = items.reduce((sum, i) => sum + i.quantity, 0)
  const firstName = customer.name?.trim().split(/\s+/)[0]

  const lines = [
    `✨🛍️ *¡Hola, ${storeName}!* 🛍️✨`,
    firstName ? `Soy ${firstName} 👋 y quiero hacer este pedido 🙌` : 'Quiero hacer este pedido 🙌',
    '',
    '🧾 *MI PEDIDO*',
    LINE,
    ...items.flatMap((i) => [
      `🔹 *${i.name}*`,
      `      ${i.quantity} × ${formatCOP(i.unitPrice)} = *${formatCOP(i.unitPrice * i.quantity)}*`,
    ]),
    LINE,
    `📦 Productos: ${units}`,
    `💰 *TOTAL: ${formatCOP(total)}*`,
  ]

  const data = [
    customer.name?.trim() && `🙋 Nombre: ${customer.name.trim()}`,
    customer.city?.trim() && `🏙️ Ciudad: ${customer.city.trim()}`,
    customer.address?.trim() && `📍 Dirección: ${customer.address.trim()}`,
    customer.notes?.trim() && `📝 Notas: ${customer.notes.trim()}`,
  ].filter(Boolean) as string[]
  if (data.length) lines.push('', '👤 *MIS DATOS*', ...data)

  if (link) lines.push('', `🔗 ${link}`)

  lines.push(
    '',
    '✅ *¿Qué sigue?*',
    '1️⃣ Me confirman el pedido (disponibilidad y envío) 📦',
    '2️⃣ Me envían los datos para el pago 💳',
    '3️⃣ ¡Despachan mi pedido! 🚀',
    '',
    'Quedo atento(a) a la confirmación. ¡Muchas gracias! 💜🌌',
  )
  return lines.join('\n')
}

export function whatsappUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
