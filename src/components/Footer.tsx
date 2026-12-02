import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { whatsappUrl } from '../lib/whatsapp'
import { WhatsAppIcon } from './Icons'
import { Logo } from './Logo'

export function Footer() {
  const { categories, settings } = useStore()
  return (
    <footer className="mt-20 border-t border-white/10 bg-space-950/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-slate-400">Explora un universo de productos y haz tu pedido en segundos por WhatsApp.</p>
        </div>
        <div>
          <h3 className="mb-3 font-display text-sm tracking-wider text-nebula-400">Categorías</h3>
          <ul className="grid grid-cols-2 gap-1.5 text-sm text-slate-300">
            {categories.slice(0, 8).map((c) => (
              <li key={c.id}>
                <Link to={`/categoria/${c.slug}`} className="hover:text-white">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          <h3 className="font-display text-sm tracking-wider text-nebula-400">¿Cómo comprar?</h3>
          <ol className="list-inside list-decimal space-y-1 text-sm text-slate-300">
            <li>Agrega productos al carrito.</li>
            <li>Envía tu pedido por WhatsApp.</li>
            <li>Coordinamos pago y entrega contigo.</li>
          </ol>
          {settings.whatsapp_number && (
            <a
              href={whatsappUrl(settings.whatsapp_number, '¡Hola! Tengo una pregunta sobre un producto.')}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              <WhatsAppIcon className="text-whatsapp" /> Escríbenos
            </a>
          )}
        </div>
      </div>
      <p className="border-t border-white/5 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} PideYa.shop · Precios en pesos colombianos (COP)
      </p>
    </footer>
  )
}
