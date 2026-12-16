import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { formatCOP } from '../lib/format'
import type { CartItem } from '../lib/types'
import { buildOrderMessage, whatsappUrl, type CustomerInfo } from '../lib/whatsapp'
import { PaymentLogoRow } from './PaymentLogos'
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from './Icons'
import { LogoMark } from './Logo'
import { ProductImage } from './ProductMedia'

const CUSTOMER_KEY = 'pideya.customer.v1'

function loadCustomer(): CustomerInfo {
  try {
    const raw = localStorage.getItem(CUSTOMER_KEY)
    if (raw) return { name: '', city: '', address: '', notes: '', ...JSON.parse(raw), }
  } catch {
    /* ignorar */
  }
  return { name: '', city: '', address: '', notes: '' }
}

export function CartDrawer() {
  const cart = useCart()
  const { products, settings, loading } = useStore()
  const [customer, setCustomer] = useState<CustomerInfo>(loadCustomer)
  const [sent, setSent] = useState(false)

  // Sincroniza precios con el catálogo actual y descarta productos que ya no están disponibles.
  const { items, unavailable } = useMemo(() => {
    if (loading) return { items: cart.items, unavailable: [] as CartItem[] }
    const byId = new Map(products.map((p) => [p.id, p]))
    const ok: CartItem[] = []
    const gone: CartItem[] = []
    for (const item of cart.items) {
      const p = byId.get(item.productId)
      if (!p || p.stock === 0) gone.push(item)
      else ok.push({ ...item, unitPrice: p.final_price, name: p.name, image: p.images[0] ?? item.image })
    }
    return { items: ok, unavailable: gone }
  }, [cart.items, products, loading])

  const total = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0)

  useEffect(() => {
    if (!cart.isOpen) setSent(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cart.close()
    if (cart.isOpen) {
      document.addEventListener('keydown', onKey)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [cart, cart.isOpen])

  const update = (field: keyof CustomerInfo) => (e: { target: { value: string } }) =>
    setCustomer((c) => ({ ...c, [field]: e.target.value }))

  const checkout = (e: FormEvent) => {
    e.preventDefault()
    if (!items.length) return
    try {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ ...customer, notes: '' }))
    } catch {
      /* ignorar */
    }
    const message = buildOrderMessage(items, customer, settings.store_name)
    window.open(whatsappUrl(settings.whatsapp_number, message), '_blank', 'noopener')
    setSent(true)
  }

  return (
    <div className={`fixed inset-0 z-50 ${cart.isOpen ? '' : 'pointer-events-none'}`} aria-hidden={!cart.isOpen}>
      <div
        onClick={cart.close}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-200 ${cart.isOpen ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-space-700 bg-space-900 shadow-2xl shadow-black/50 transition-transform duration-300 ease-[var(--ease-out-expo)] ${cart.isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b border-space-700 px-5 py-3">
          <h2 className="type-title">Tu carrito{cart.count > 0 && <span className="ml-2 font-mono text-sm font-normal text-ink-mute">{cart.count}</span>}</h2>
          <button type="button" onClick={cart.close} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-ink/5" aria-label="Cerrar carrito">
            <CloseIcon />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-whatsapp/15 text-whatsapp"><WhatsAppIcon width={28} height={28} /></span>
            <h3 className="type-section">Tu pedido está listo en WhatsApp</h3>
            <p className="text-ink-soft">
              Abrimos WhatsApp con tu pedido. Presiona <b>Enviar</b>: primero te confirmamos el pedido y luego te enviamos los datos para el pago.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" className="btn-primary" onClick={() => { cart.clear(); cart.close() }}>
                Listo, vaciar carrito
              </button>
              <button type="button" className="btn-ghost" onClick={() => setSent(false)}>Volver al carrito</button>
            </div>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <LogoMark className="h-14 w-14 opacity-70" />
            <h3 className="type-title">Tu carrito está vacío</h3>
            <p className="text-ink-mute">Agrega productos y envía tu pedido por WhatsApp en un minuto.</p>
            <Link to="/catalogo" onClick={cart.close} className="btn-primary">Ver el catálogo</Link>
          </div>
        ) : (
          <form onSubmit={checkout} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.productId} className="flex gap-3 rounded-xl border border-space-700 bg-space-950 p-2.5">
                    <Link to={`/producto/${item.slug}`} onClick={cart.close} className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                      <ProductImage src={item.image} alt={item.name} />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{item.name}</span>
                      <span className="font-mono text-xs text-ink-mute">{formatCOP(item.unitPrice)} c/u</span>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-space-600">
                          <button type="button" className="flex h-9 w-9 items-center justify-center text-ink-soft hover:text-ink" onClick={() => cart.setQuantity(item.productId, item.quantity - 1)} aria-label="Quitar uno">
                            <MinusIcon width={14} height={14} />
                          </button>
                          <span className="w-6 text-center font-mono text-sm">{item.quantity}</span>
                          <button type="button" className="flex h-9 w-9 items-center justify-center text-ink-soft hover:text-ink" onClick={() => cart.setQuantity(item.productId, item.quantity + 1)} aria-label="Agregar uno">
                            <PlusIcon width={14} height={14} />
                          </button>
                        </div>
                        <span className="font-mono text-sm">{formatCOP(item.unitPrice * item.quantity)}</span>
                      </div>
                    </div>
                    <button type="button" className="flex h-9 w-9 items-center justify-center self-start rounded-lg text-ink-mute hover:text-rose-400" onClick={() => cart.remove(item.productId)} aria-label={`Eliminar ${item.name}`}>
                      <TrashIcon width={16} height={16} />
                    </button>
                  </li>
                ))}
              </ul>

              {unavailable.length > 0 && (
                <div className="rounded-xl border border-star-500/30 bg-star-500/10 p-3 text-sm text-star-ink">
                  Ya no están disponibles y no se incluirán: {unavailable.map((i) => i.name).join(', ')}.{' '}
                  <button type="button" className="underline" onClick={() => unavailable.forEach((i) => cart.remove(i.productId))}>
                    Quitar
                  </button>
                </div>
              )}

              <fieldset className="space-y-2.5">
                <legend className="eyebrow mb-2.5">¿A dónde lo enviamos?</legend>
                <input className="input" placeholder="Tu nombre *" required value={customer.name} onChange={update('name')} autoComplete="name" />
                <input className="input" placeholder="Ciudad" value={customer.city} onChange={update('city')} autoComplete="address-level2" />
                <input className="input" placeholder="Dirección de entrega" value={customer.address} onChange={update('address')} autoComplete="street-address" />
                <textarea className="input min-h-16 resize-y" placeholder="Notas (talla, color, horario...)" value={customer.notes} onChange={update('notes')} />
              </fieldset>

              <section aria-labelledby="antes-de-enviar" className="space-y-3 rounded-xl border border-space-700 bg-space-950 p-4">
                <h3 id="antes-de-enviar" className="eyebrow">Antes de enviar tu pedido</h3>
                <ol className="space-y-2 text-sm text-ink-soft">
                  {[
                    'Te llega a WhatsApp con productos, cantidades y total. Solo presionas Enviar.',
                    'Te confirmamos disponibilidad y los detalles de la entrega.',
                    'Pagas con el medio que prefieras y nos envías el comprobante por el mismo chat.',
                    'Despachamos tu pedido y te avisamos cuando va en camino.',
                  ].map((t, i) => (
                    <li key={t} className="flex gap-2.5">
                      <span className="font-mono text-xs leading-5 text-star-ink">0{i + 1}</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
                <div className="space-y-2 border-t border-space-700 pt-3">
                  <p className="text-xs text-ink-mute">Medios de pago que recibimos</p>
                  <PaymentLogoRow />
                </div>
              </section>
            </div>

            <div className="space-y-3 border-t border-space-700 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
              <div className="flex items-center justify-between">
                <span className="eyebrow">Total</span>
                <span className="font-mono text-2xl font-medium tracking-[-0.02em]">{formatCOP(total)}</span>
              </div>
              <p className="text-xs text-ink-mute">Aún no pagas nada: primero confirmamos tu pedido por WhatsApp.</p>
              <button type="submit" className="btn-whatsapp w-full" disabled={!items.length || !settings.whatsapp_number}>
                <WhatsAppIcon /> Enviar pedido por WhatsApp
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  )
}
