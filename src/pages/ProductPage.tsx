import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeftIcon, MinusIcon, PlayIcon, PlusIcon, WhatsAppIcon } from '../components/Icons'
import { Price } from '../components/Price'
import { ProductGrid } from '../components/ProductCard'
import { ProductImage } from '../components/ProductMedia'
import { EmptyState } from '../components/States'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { formatCOP } from '../lib/format'
import { whatsappUrl } from '../lib/whatsapp'

type Media = { type: 'image' | 'video'; src: string }

export function ProductPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { products, categories, settings, loading } = useStore()
  const { add, open } = useCart()
  const [active, setActive] = useState(0)
  const [quantity, setQuantity] = useState(1)

  const product = products.find((p) => p.slug === slug)

  if (loading)
    return (
      <div className="grid gap-8 md:grid-cols-2">
        <div className="glass aspect-square animate-pulse" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-white/10" />
          <div className="h-6 w-1/3 animate-pulse rounded bg-white/10" />
        </div>
      </div>
    )

  if (!product)
    return (
      <EmptyState title="Este producto ya no está en órbita">
        <p className="text-slate-400">Puede que se haya agotado o descontinuado.</p>
        <Link to="/catalogo" className="btn-primary">Ver catálogo</Link>
      </EmptyState>
    )

  const category = categories.find((c) => c.id === product.category_id)
  const media: Media[] = [
    ...product.images.map((src) => ({ type: 'image' as const, src })),
    ...product.videos.map((src) => ({ type: 'video' as const, src })),
  ]
  const current = media[Math.min(active, media.length - 1)]
  const soldOut = product.stock === 0
  const maxQty = product.stock ?? 99
  const related = products.filter((p) => p.category_id === product.category_id && p.id !== product.id).slice(0, 4)
  const promoEnds = product.promo_active && product.promo_ends_at ? new Date(product.promo_ends_at) : null

  const askUrl = whatsappUrl(
    settings.whatsapp_number,
    `¡Hola! Me interesa este producto: ${product.name} (${formatCOP(product.final_price)}). ${window.location.href}`,
  )

  return (
    <div className="space-y-14">
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-sm text-slate-400">
          <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-1 hover:text-white">
            <ArrowLeftIcon width={16} height={16} /> Volver
          </button>
          {category && (
            <>
              <span>/</span>
              <Link to={`/categoria/${category.slug}`} className="hover:text-white">{category.name}</Link>
            </>
          )}
        </nav>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          {/* Galería */}
          <div className="space-y-3">
            <div className="glass relative aspect-square overflow-hidden">
              {!current ? (
                <ProductImage alt={product.name} />
              ) : current.type === 'image' ? (
                <ProductImage src={current.src} alt={product.name} />
              ) : (
                <video key={current.src} src={current.src} controls autoPlay muted loop playsInline className="h-full w-full bg-black object-contain" />
              )}
              {product.promo_active && (
                <span className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-nebula-500 px-3 py-1 text-sm font-bold shadow">
                  {product.promo_label || 'Promo'}
                </span>
              )}
            </div>
            {media.length > 1 && (
              <div className="scrollbar-none flex gap-2 overflow-x-auto">
                {media.map((m, i) => (
                  <button
                    key={m.src}
                    type="button"
                    onClick={() => setActive(i)}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${i === active ? 'border-nebula-400' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    aria-label={m.type === 'video' ? `Ver video ${i + 1}` : `Ver foto ${i + 1}`}
                  >
                    {m.type === 'image' ? (
                      <img src={m.src} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <>
                        <video src={m.src} muted preload="metadata" className="h-full w-full object-cover" />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/40"><PlayIcon /></span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información */}
          <div className="space-y-6">
            <div className="space-y-3">
              <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{product.name}</h1>
              <Price product={product} size="lg" />
              {product.promo_active && product.final_price < product.price && (
                <p className="text-sm text-cosmic-400">
                  Ahorras {formatCOP(product.price - product.final_price)}
                  {promoEnds && ` · Promo válida hasta el ${promoEnds.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}`}
                </p>
              )}
              {product.stock != null && product.stock > 0 && product.stock <= 5 && (
                <p className="text-sm text-amber-300">¡Solo quedan {product.stock} unidades!</p>
              )}
            </div>

            {product.description && (
              <div className="whitespace-pre-line leading-relaxed text-slate-300">{product.description}</div>
            )}

            <div className="glass space-y-4 p-5">
              {soldOut ? (
                <p className="font-medium text-slate-300">Producto agotado por ahora. Escríbenos y te avisamos cuando vuelva.</p>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-full border border-white/15">
                    <button type="button" className="p-3 hover:text-nebula-400" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Menos">
                      <MinusIcon width={16} height={16} />
                    </button>
                    <span className="w-8 text-center font-semibold" aria-live="polite">{quantity}</span>
                    <button type="button" className="p-3 hover:text-nebula-400" onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} aria-label="Más">
                      <PlusIcon width={16} height={16} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn-primary flex-1"
                    onClick={() => {
                      add(product, quantity)
                      setQuantity(1)
                      open()
                    }}
                  >
                    Agregar al carrito
                  </button>
                </div>
              )}
              {settings.whatsapp_number && (
                <a href={askUrl} target="_blank" rel="noreferrer" className="btn-ghost w-full">
                  <WhatsAppIcon className="text-whatsapp" /> Preguntar por WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-xl font-bold">También te puede gustar</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}
