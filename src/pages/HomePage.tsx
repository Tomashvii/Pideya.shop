import { Link } from 'react-router-dom'
import { CategoryChips } from '../components/CategoryChips'
import { ProductGrid } from '../components/ProductCard'
import { EmptyState, LoadingGrid } from '../components/States'
import { useStore } from '../context/StoreContext'

function Section({ title, subtitle, link, children }: { title: string; subtitle?: string; link?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold sm:text-2xl">{title}</h2>
          {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
        </div>
        {link && <Link to={link} className="shrink-0 text-sm text-nebula-400 hover:text-white">Ver todo →</Link>}
      </div>
      {children}
    </section>
  )
}

export function HomePage() {
  const { products, categories, loading, error } = useStore()
  const promos = products.filter((p) => p.promo_active)
  const featured = products.filter((p) => p.featured)
  const latest = products.slice(0, 8)

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-space-800/80 via-space-900/70 to-space-950/80 px-6 py-14 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-nebula-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-cosmic-400/20 blur-3xl" />
        <svg viewBox="0 0 200 200" className="pointer-events-none absolute right-4 top-1/2 hidden h-64 w-64 -translate-y-1/2 animate-float md:block lg:right-16 lg:h-80 lg:w-80" aria-hidden>
          <defs>
            <radialGradient id="hero-planet" cx="35%" cy="30%" r="75%">
              <stop offset="0" stopColor="#f5d0fe" />
              <stop offset=".45" stopColor="#a855f7" />
              <stop offset="1" stopColor="#1e1b4b" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="55" fill="url(#hero-planet)" />
          <ellipse cx="100" cy="100" rx="92" ry="22" fill="none" stroke="#67e8f9" strokeOpacity=".8" strokeWidth="4" transform="rotate(-18 100 100)" />
          <circle cx="170" cy="40" r="5" fill="#fde68a" />
          <circle cx="30" cy="165" r="3" fill="#fff" />
        </svg>
        <div className="relative max-w-xl space-y-5">
          <span className="inline-block rounded-full border border-nebula-400/40 bg-nebula-500/10 px-3 py-1 text-xs font-medium tracking-wide text-nebula-400">
            ✦ Pedidos fáciles por WhatsApp
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            Tu universo de compras, <span className="text-gradient">a un mensaje</span>
          </h1>
          <p className="text-lg text-slate-300">
            Explora cientos de productos, arma tu carrito y envíanos tu pedido por WhatsApp. Sin registros ni pagos en línea.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/catalogo" className="btn-primary">Explorar catálogo</Link>
            {promos.length > 0 && <a href="#promos" className="btn-ghost">Ver promociones</a>}
          </div>
        </div>
      </section>

      {categories.length > 0 && <CategoryChips categories={categories} />}

      {error && <EmptyState title="Houston, tenemos un problema">{error}</EmptyState>}

      {loading ? (
        <LoadingGrid />
      ) : (
        <>
          {promos.length > 0 && (
            <div id="promos" className="scroll-mt-24">
              <Section title="🔥 Promociones" subtitle="Ofertas que vuelan rápido" link="/catalogo?promo=1">
                <ProductGrid products={promos.slice(0, 8)} />
              </Section>
            </div>
          )}
          {featured.length > 0 && (
            <Section title="⭐ Destacados" link="/catalogo">
              <ProductGrid products={featured.slice(0, 8)} />
            </Section>
          )}
          {latest.length > 0 ? (
            <Section title="🛰️ Recién llegados" link="/catalogo">
              <ProductGrid products={latest} />
            </Section>
          ) : (
            !error && <EmptyState title="Pronto aterrizan los primeros productos" />
          )}
        </>
      )}
    </div>
  )
}
