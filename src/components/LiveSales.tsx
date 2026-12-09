import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { formatCOP } from '../lib/format'
import { initialSales, ordersToday, randomSale, timeAgo, type LiveSale } from '../lib/liveSales'
import { CloseIcon } from './Icons'
import { ProductImage } from './ProductMedia'

const MAX_VISIBLE = 5

/** Reloj compartido para refrescar los "hace X minutos". */
function useNow(intervalMs = 20_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(t)
  }, [intervalMs])
  return now
}

function LiveDot() {
  return (
    <span className="relative flex h-2.5 w-2.5" aria-hidden>
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-60" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-whatsapp" />
    </span>
  )
}

function SaleRow({ sale, now, fresh }: { sale: LiveSale; now: number; fresh: boolean }) {
  return (
    <li className={`flex items-center gap-3 rounded-xl border border-space-700 bg-space-900/70 p-2.5 pr-4 ${fresh ? 'animate-enter' : ''}`}>
      <Link to={`/producto/${sale.product.slug}`} className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-space-800">
        <ProductImage src={sale.product.images[0]} alt={sale.product.name} />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">
          <span className="font-medium">{sale.buyer}</span> <span className="text-ink-mute">de {sale.city} pidió</span>
        </p>
        <Link to={`/producto/${sale.product.slug}`} className="block truncate text-sm font-medium text-ink-soft hover:text-ink">
          {sale.quantity > 1 ? `${sale.quantity} × ` : ''}{sale.product.name}
        </Link>
        <p className="font-mono text-[0.6875rem] text-ink-mute sm:hidden">
          <span className="text-star-ink">{formatCOP(sale.product.final_price * sale.quantity)}</span> · {timeAgo(sale.at, now)}
        </p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <p className="font-mono text-sm text-star-ink">{formatCOP(sale.product.final_price * sale.quantity)}</p>
        <p className="font-mono text-[0.6875rem] text-ink-mute">{timeAgo(sale.at, now)}</p>
      </div>
    </li>
  )
}

/** Sección de portada: feed de pedidos recientes que se actualiza solo. */
export function LiveSalesSection() {
  const { products } = useStore()
  const [sales, setSales] = useState<LiveSale[]>([])
  const [orders, setOrders] = useState(() => ordersToday())
  const [freshId, setFreshId] = useState<string | null>(null)
  const now = useNow()

  useEffect(() => {
    if (products.length === 0) return
    setSales(initialSales(products, MAX_VISIBLE))
    let timer: number
    const schedule = () => {
      timer = window.setTimeout(() => {
        const sale = randomSale(products)
        if (sale) {
          setSales((list) => [sale, ...list].slice(0, MAX_VISIBLE))
          setFreshId(sale.id)
          setOrders((n) => n + 1)
        }
        schedule()
      }, 7_000 + Math.random() * 8_000)
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [products])

  if (sales.length === 0) return null

  return (
    <section aria-labelledby="envivo-title" className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-14">
      <div className="space-y-4">
        <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft">
          <LiveDot /> En vivo
        </p>
        <h2 id="envivo-title" className="type-section">Ventas en tiempo real.</h2>
        <p className="max-w-sm text-sm leading-relaxed text-ink-mute">
          Así se mueve la tienda ahora mismo: pedidos que llegan por WhatsApp desde toda Colombia.
        </p>
        <dl className="flex gap-8 pt-2">
          <div>
            <dt className="eyebrow">Pedidos hoy</dt>
            <dd className="mt-2 font-display text-4xl font-bold tabular-nums tracking-tight">{orders}</dd>
          </div>
          <div>
            <dt className="eyebrow">Último pedido</dt>
            <dd className="mt-2 font-display text-4xl font-bold tracking-tight">{timeAgo(sales[0].at, now).replace('hace ', '')}</dd>
          </div>
        </dl>
      </div>
      <ol className="min-w-0 space-y-2.5" aria-live="polite" aria-relevant="additions">
        {sales.map((s) => (
          <SaleRow key={s.id} sale={s} now={now} fresh={s.id === freshId} />
        ))}
      </ol>
    </section>
  )
}

/** Aviso flotante (abajo a la izquierda) que aparece de vez en cuando en toda la tienda. */
export function LiveSaleToast() {
  const { products } = useStore()
  const { isOpen } = useCart()
  const { pathname } = useLocation()
  const [sale, setSale] = useState<LiveSale | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const hideTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (products.length === 0 || dismissed) return
    let timer: number
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        const next = randomSale(products, Date.now() - Math.floor(Math.random() * 4) * 60_000)
        setSale(next)
        window.clearTimeout(hideTimer.current)
        hideTimer.current = window.setTimeout(() => setSale(null), 6_000)
        schedule(22_000 + Math.random() * 18_000)
      }, delay)
    }
    schedule(12_000)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(hideTimer.current)
    }
  }, [products, dismissed])

  if (!sale || dismissed || isOpen || pathname === '/') return null

  return (
    <div role="status" className="fixed bottom-4 left-4 z-30 w-[min(22rem,calc(100vw-2rem))] animate-enter">
      <div className="flex items-center gap-3 rounded-2xl border border-space-600 bg-space-900/95 p-2.5 pr-2 shadow-2xl shadow-black/40 backdrop-blur-md">
        <Link to={`/producto/${sale.product.slug}`} className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-space-800">
          <ProductImage src={sale.product.images[0]} alt={sale.product.name} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-xs text-ink-mute">
            <LiveDot /> {sale.buyer} de {sale.city}
          </p>
          <Link to={`/producto/${sale.product.slug}`} className="block truncate text-sm font-medium hover:text-star-ink">
            pidió {sale.product.name}
          </Link>
          <p className="font-mono text-[0.6875rem] text-ink-mute">{timeAgo(sale.at)}</p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-mute hover:text-ink"
          aria-label="No mostrar más avisos de ventas"
        >
          <CloseIcon width={16} height={16} />
        </button>
      </div>
    </div>
  )
}
