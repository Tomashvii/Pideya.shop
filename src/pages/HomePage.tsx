import { Link } from 'react-router-dom'
import { CategoryChips } from '../components/CategoryChips'
import { GalaxyBackground } from '../components/GalaxyBackground'
import { PaymentMethodsSection } from '../components/PaymentMethods'
import { StoreContactSection } from '../components/StoreQr'
import { ArrowRightIcon, BagIcon, ChatIcon, CheckIcon, WhatsAppIcon } from '../components/Icons'
import { Price } from '../components/Price'
import { ProductGrid } from '../components/ProductCard'
import { ProductImage } from '../components/ProductMedia'
import { SalesCounter } from '../components/SalesCounter'
import { Seo, siteUrl } from '../components/Seo'
import { EmptyState, LoadingGrid } from '../components/States'
import { useStore } from '../context/StoreContext'
import { discountPercent, formatCOP } from '../lib/format'
import type { Product } from '../lib/types'
import { STORE_SLOGAN } from '../lib/brand'

function Section({
  id,
  note,
  title,
  link,
  linkLabel = 'Ver todo',
  children,
}: {
  id?: string
  note?: string
  title: string
  link?: string
  linkLabel?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-32 space-y-4 sm:scroll-mt-24 sm:space-y-6" aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="flex items-end justify-between gap-x-4 sm:gap-x-6">
        <div className="min-w-0 space-y-1 sm:space-y-2">
          <h2 id={id ? `${id}-title` : undefined} className="type-section">{title}</h2>
          {note && <p className="text-sm text-ink-mute">{note}</p>}
        </div>
        {link && (
          <Link to={link} className="group -my-1 flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink">
            <span className="sm:hidden" aria-hidden>Ver todo</span>
            <span className="sr-only sm:not-sr-only">{linkLabel}</span>
            <ArrowRightIcon width={16} height={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

/** Tarjeta de la mejor promo dentro de la portada: un producto real, su precio y cuánto se ahorra. */
function SpotlightCard({ product }: { product: Product }) {
  const savings = product.price - product.final_price
  return (
    <Link
      to={`/producto/${product.slug}`}
      className="group flex w-full max-w-sm items-center gap-4 rounded-2xl border border-space-600/80 bg-space-900/80 p-3 backdrop-blur-md transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-star-500/60"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-space-800">
        <ProductImage src={product.images[0]} alt={product.name} eager />
      </div>
      <div className="min-w-0 space-y-1">
        <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-star-ink">Mejor oferta · -{discountPercent(product.price, product.final_price)}%</p>
        <p className="truncate text-sm font-medium">{product.name}</p>
        <Price product={product} />
        <p className="text-xs text-ink-mute">Ahorras {formatCOP(savings)}</p>
      </div>
    </Link>
  )
}

function Hero({ promoCount, spotlight, video }: { promoCount: number; spotlight?: Product; video?: string }) {
  return (
    <section data-theme="dark" className="relative isolate overflow-hidden border-b border-space-700/60 bg-space-950 text-ink" aria-labelledby="hero-title">
      <GalaxyBackground video={video} />
      {/* Velo para que el texto siempre se lea sobre la galaxia */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-space-950 via-space-950/75 to-space-950/0 max-md:bg-gradient-to-b max-md:from-space-950/0 max-md:from-25% max-md:via-space-950/85 max-md:via-55% max-md:to-space-950" />
      <div className="relative mx-auto flex max-w-7xl flex-col justify-center gap-5 px-4 pb-6 pt-7 sm:gap-10 sm:px-6 sm:pb-14 sm:pt-52 md:min-h-[min(760px,calc(100svh-64px))] md:pt-20 lg:pb-20">
        {/* Logo del cliente: insignia redonda con brillo azul. */}
        <img
          src={`${import.meta.env.BASE_URL}tekko-logo.webp`}
          alt="TEKKO, tecnología que te conecta"
          width={640}
          height={640}
          fetchPriority="high"
          className="pointer-events-none absolute right-4 top-12 w-24 animate-enter rounded-full shadow-[0_0_60px_-6px_rgb(30_155_255/0.6)] [animation-delay:200ms] sm:top-6 sm:w-44 md:hidden lg:right-6 lg:top-12 lg:block lg:w-[340px] xl:w-[380px]"
        />
        <div className="max-w-2xl space-y-4 sm:space-y-6">
          <p className="eyebrow animate-enter text-ice-300">{STORE_SLOGAN}</p>
          <h1 id="hero-title" className="type-hero animate-enter pr-28 [animation-delay:0ms] sm:pr-0">
            Lo que buscas, pedido en un solo mensaje.
          </h1>
          <p className="type-lead max-w-xl animate-enter [animation-delay:120ms]">
            <span className="hidden sm:inline">Audífonos, smartwatches, carcasas, luces, accesorios y más. </span>Envías tu carrito por WhatsApp y una persona te confirma pago y entrega.<span className="hidden sm:inline"> Sin crear cuenta.</span>
          </p>
          <div className="flex animate-enter gap-2.5 sm:flex-wrap sm:gap-3 [animation-delay:180ms]">
            <Link to="/catalogo" className="btn-primary flex-1 whitespace-nowrap px-3 sm:flex-none sm:px-6">
              Ver el catálogo <ArrowRightIcon width={18} height={18} />
            </Link>
            {promoCount > 0 && (
              <a href="#promos" className="btn-ghost flex-1 whitespace-nowrap px-3 sm:flex-none sm:px-5">
                <span>{promoCount} <span className="hidden sm:inline">{promoCount === 1 ? 'producto ' : 'productos '}</span>en oferta</span>
              </a>
            )}
          </div>
          <ul className="hidden animate-enter flex-wrap gap-x-6 gap-y-2 pt-2 text-sm text-ink-soft [animation-delay:240ms] sm:flex">
            {['Sin registro', 'Pedido listo en 1 minuto', 'Atención por una persona real'].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckIcon width={16} height={16} className="text-star-ink" /> {t}
              </li>
            ))}
          </ul>
          <SalesCounter className="animate-enter [animation-delay:300ms]" />
        </div>
        {spotlight && (
          <div className="animate-enter [animation-delay:320ms] lg:absolute lg:bottom-16 lg:right-6">
            <SpotlightCard product={spotlight} />
          </div>
        )}
      </div>
    </section>
  )
}

const steps = [
  { icon: BagIcon, title: 'Arma tu carrito', text: 'Agrega lo que te guste. Puedes cambiar cantidades cuando quieras.' },
  { icon: WhatsAppIcon, title: 'Envíalo por WhatsApp', text: 'El mensaje sale listo con productos, precios y total. Solo presionas Enviar.' },
  { icon: ChatIcon, title: 'Confirmamos contigo', text: 'Te respondemos para acordar el pago y la entrega. Sin sorpresas.' },
]

function HowItWorks() {
  return (
    <section aria-labelledby="como-title" className="surface grid gap-4 p-4 sm:gap-8 sm:p-10 lg:grid-cols-[1fr_2fr] lg:gap-14">
      <div className="space-y-3">
        <h2 id="como-title" className="type-title sm:type-section">Pedir es así de fácil.</h2>
        <p className="hidden text-sm text-ink-mute sm:block">Tres pasos, sin formularios largos ni pagos en línea.</p>
      </div>
      <ol className="grid grid-cols-3 gap-2 sm:gap-6">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="space-y-2 sm:space-y-2.5">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-space-600 text-star-ink">
                <Icon width={20} height={20} />
              </span>
              <span className="font-mono text-xs text-ink-mute">0{i + 1}</span>
            </div>
            <h3 className="font-display text-sm font-semibold leading-tight tracking-[-0.015em] sm:text-lg">{title}</h3>
            <p className="hidden text-sm leading-relaxed text-ink-mute sm:block">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function HomePage() {
  const { products, categories, settings, loading, error } = useStore()
  const promos = products.filter((p) => p.promo_active && p.stock !== 0)
  const featured = products.filter((p) => p.featured)
  const latest = products.slice(0, 8)
  const spotlight = [...promos]
    .filter((p) => p.final_price < p.price)
    .sort((a, b) => (b.price - b.final_price) / b.price - (a.price - a.final_price) / a.price)[0]
  const nextPromoEnd = promos
    .map((p) => p.promo_ends_at)
    .filter((d): d is string => !!d && new Date(d) > new Date())
    .sort()[0]

  return (
    <>
      <Seo
        title="TEKKObuy.com · Compra online y pide por WhatsApp en Colombia"
        description="Tecnología que te conecta: audífonos, smartwatches, carcasas, luces y accesorios. Elige tus productos, arma tu carrito y confirma tu pedido por WhatsApp en un minuto. Sin registros ni pagos en línea."
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'TEKKObuy.com',
          url: siteUrl('/'),
          inLanguage: 'es-CO',
          potentialAction: {
            '@type': 'SearchAction',
            target: `${siteUrl('/catalogo')}?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        }}
      />
      <Hero promoCount={promos.length} spotlight={spotlight} video={settings.hero_video} />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:space-y-20 sm:py-12 sm:px-6">
        {categories.length > 0 && <CategoryChips categories={categories} />}

        {error && <EmptyState title="No pudimos cargar el catálogo">{error}</EmptyState>}

        {loading ? (
          <LoadingGrid />
        ) : (
          <>
            {(() => {
              // Catálogo e información intercalados: catálogo, cómo pedir, catálogo, medios de pago, catálogo.
              // Si hay menos bloques de productos, la información que sobra va al final.
              const catalog = [
                promos.length > 0 && (
                  <Section
                    key="promos"
                    id="promos"
                    note={nextPromoEnd ? `Precios rebajados hasta el ${new Date(nextPromoEnd).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}.` : 'Precios rebajados por tiempo limitado.'}
                    title="Ofertas que no se quedan mucho tiempo"
                    link="/catalogo?promo=1"
                    linkLabel="Ver todas las ofertas"
                  >
                    <ProductGrid products={promos.slice(0, 8)} />
                  </Section>
                ),
                featured.length > 0 && (
                  <Section key="destacados" id="destacados" title="Elegidos por nosotros" note="Lo que más nos gusta del catálogo." link="/catalogo">
                    <ProductGrid products={featured.slice(0, 8)} />
                  </Section>
                ),
                latest.length > 0 && (
                  <Section key="nuevos" id="nuevos" title="Recién llegados" link="/catalogo">
                    <ProductGrid products={latest} />
                  </Section>
                ),
              ].filter(Boolean)
              const info = [<HowItWorks key="como" />, <PaymentMethodsSection key="pagos" />]
              return [
                ...catalog.flatMap((block, i) => [block, info[i]]),
                ...info.slice(catalog.length),
              ]
            })()}
            {latest.length === 0 && !error && <EmptyState title="Pronto llegan los primeros productos" />}

            <StoreContactSection />
          </>
        )}
      </div>
    </>
  )
}
