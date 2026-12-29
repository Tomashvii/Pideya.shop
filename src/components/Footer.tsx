import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { Logo } from './Logo'
import { PaymentLogoRow } from './PaymentLogos'
import { StoreQrCode } from './StoreQr'
import { STORE_PHONE_DISPLAY, STORE_SLOGAN } from '../lib/brand'

export function Footer() {
  const { categories } = useStore()
  return (
    <footer className="mt-10 border-t sm:mt-24 border-space-700/70">
      <div className="mx-auto grid max-w-7xl gap-7 px-4 py-8 sm:gap-10 sm:py-12 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ice-300">{STORE_SLOGAN}</p>
          <p className="max-w-xs text-sm leading-relaxed text-ink-mute">
            Tienda online en Colombia. Eliges, armas tu carrito y confirmas el pedido con una persona real por WhatsApp.
          </p>
          <div className="space-y-2 pt-2">
            <h2 className="eyebrow">Medios de pago</h2>
            <PaymentLogoRow />
          </div>
        </div>
        <div>
          <h2 className="eyebrow mb-3">Categorías</h2>
          <ul className="grid grid-cols-2 gap-x-4 text-sm text-ink-soft">
            {categories.slice(0, 8).map((c) => (
              <li key={c.id}>
                <Link to={`/categoria/${c.slug}`} className="flex min-h-9 items-center hover:text-ink">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          <h2 className="eyebrow hidden sm:block">Cómo comprar</h2>
          <ol className="hidden space-y-1.5 text-sm text-ink-soft sm:block">
            <li><span className="mr-2 font-mono text-star-ink">01</span>Agrega productos al carrito.</li>
            <li><span className="mr-2 font-mono text-star-ink">02</span>Envía el pedido por WhatsApp.</li>
            <li><span className="mr-2 font-mono text-star-ink">03</span>Acordamos pago y entrega contigo.</li>
          </ol>
          <div className="flex items-center gap-4 pt-2">
            <StoreQrCode className="w-24" />
            <div className="space-y-1">
              <p className="text-sm font-medium">Escanéame y escríbenos</p>
              <p className="font-mono text-sm text-ink-soft">{STORE_PHONE_DISPLAY}</p>
            </div>
          </div>
        </div>
      </div>
      <p className="border-t border-space-700/50 px-4 py-5 text-center font-mono text-xs text-ink-mute">
        © {new Date().getFullYear()} TEKKObuy.com · Precios en pesos colombianos (COP)
      </p>
    </footer>
  )
}
