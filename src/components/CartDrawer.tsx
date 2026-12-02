import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { formatCOP } from '../lib/format'
import type { CartItem } from '../lib/types'
import { buildOrderMessage, whatsappUrl, type CustomerInfo } from '../lib/whatsapp'
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from './Icons'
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
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity ${cart.isOpen ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-space-900/95 shadow-2xl shadow-nebula-500/20 backdrop-blur-xl transition-transform duration-300 ${cart.isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-display text-lg font-bold">Tu carrito</h2>
          <button type="button" onClick={cart.close} className="rounded-full p-2 hover:bg-white/10" aria-label="Cerrar carrito">
            <CloseIcon />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="text-5xl">🚀</div>
            <h3 className="font-display text-xl font-bold">¡Pedido en órbita!</h3>
            <p className="text-slate-300">
              Abrimos WhatsApp con tu pedido. Solo tienes que presionar <b>Enviar</b> y te responderemos para coordinar el pago y la entrega.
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
            <div className="text-5xl animate-float">🪐</div>
            <p className="text-slate-300">Tu carrito está flotando vacío en el espacio.</p>
            <Link to="/catalogo" onClick={cart.close} className="btn-primary">Explorar productos</Link>
          </div>
        ) : (
          <form onSubmit={checkout} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.productId} className="flex gap-3 rounded-xl border border-white/10 bg-space-950/50 p-2.5">
                    <Link to={`/producto/${item.slug}`} onClick={cart.close} className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                      <ProductImage src={item.image} alt={item.name} />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{item.name}</span>
                      <span className="text-sm text-slate-400">{formatCOP(item.unitPrice)}</span>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-white/15">
                          <button type="button" className="p-1.5 hover:text-nebula-400" onClick={() => cart.setQuantity(item.productId, item.quantity - 1)} aria-label="Quitar uno">
                            <MinusIcon width={14} height={14} />
                          </button>
                          <span className="w-7 text-center text-sm">{item.quantity}</span>
                          <button type="button" className="p-1.5 hover:text-nebula-400" onClick={() => cart.setQuantity(item.productId, item.quantity + 1)} aria-label="Agregar uno">
                            <PlusIcon width={14} height={14} />
                          </button>
                        </div>
                        <span className="text-sm font-semibold">{formatCOP(item.unitPrice * item.quantity)}</span>
                      </div>
                    </div>
                    <button type="button" className="self-start p-1 text-slate-500 hover:text-rose-400" onClick={() => cart.remove(item.productId)} aria-label={`Eliminar ${item.name}`}>
                      <TrashIcon width={16} height={16} />
                    </button>
                  </li>
                ))}
              </ul>

              {unavailable.length > 0 && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
                  Ya no están disponibles y no se incluirán: {unavailable.map((i) => i.name).join(', ')}.{' '}
                  <button type="button" className="underline" onClick={() => unavailable.forEach((i) => cart.remove(i.productId))}>
                    Quitar
                  </button>
                </div>
              )}

              <fieldset className="space-y-2.5 rounded-xl border border-white/10 p-4">
                <legend className="px-1 text-sm font-medium text-nebula-400">Tus datos para el pedido</legend>
                <input className="input" placeholder="Nombre *" required value={customer.name} onChange={update('name')} autoComplete="name" />
                <input className="input" placeholder="Ciudad" value={customer.city} onChange={update('city')} autoComplete="address-level2" />
                <input className="input" placeholder="Dirección de entrega" value={customer.address} onChange={update('address')} autoComplete="street-address" />
                <textarea className="input min-h-16 resize-y" placeholder="Notas (talla, color, horario...)" value={customer.notes} onChange={update('notes')} />
              </fieldset>
            </div>

            <div className="space-y-3 border-t border-white/10 px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Total</span>
                <span className="text-2xl font-bold">{formatCOP(total)}</span>
              </div>
              <p className="text-xs text-slate-400">El pago y el envío se coordinan directamente por WhatsApp.</p>
              <button type="submit" className="btn-whatsapp w-full" disabled={!items.length || !settings.whatsapp_number}>
                <WhatsAppIcon /> Pedir por WhatsApp
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  )
}
