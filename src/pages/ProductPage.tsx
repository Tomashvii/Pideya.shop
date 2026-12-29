import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckIcon, MinusIcon, PlayIcon, PlusIcon, WhatsAppIcon } from '../components/Icons'
import { Price } from '../components/Price'
import { ProductGrid } from '../components/ProductCard'
import { ProductImage } from '../components/ProductMedia'
import { Seo, siteUrl } from '../components/Seo'
import { EmptyState } from '../components/States'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import { formatCOP } from '../lib/format'
import { buildOrderMessage, whatsappUrl } from '../lib/whatsapp'

type Media = { type: 'image' | 'video'; src: string }

export function ProductPage() {
  const { slug } = useParams()
  const { products, categories, settings, loading } = useStore()
  const { add, open } = useCart()
  const [active, setActive] = useState(0)
  const [quantity, setQuantity] = useState(1)

  const product = products.find((p) => p.slug === slug)

  if (loading)
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-2xl bg-space-700/50" />
        <div className="space-y-4">
          <div className="h-9 w-2/3 animate-pulse rounded bg-space-700/50" />
          <div className="h-7 w-1/3 animate-pulse rounded bg-space-700/50" />
        </div>
      </div>
    )

  if (!product)
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <Seo title="Producto no disponible · TEKKObuy.com" description="Este producto ya no está disponible." path={`/producto/${slug}`} noindex />
        <EmptyState title="Este producto ya no está disponible">
          <p className="text-ink-mute">Puede que se haya agotado o descontinuado.</p>
          <Link to="/catalogo" className="btn-primary">Ver el catálogo</Link>
        </EmptyState>
      </div>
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
  const onSale = product.promo_active && product.final_price < product.price
  const lowStock = product.stock != null && product.stock > 0 && product.stock <= 5
  const path = `/producto/${product.slug}`

  const askUrl = whatsappUrl(
    settings.whatsapp_number,
    `¡Hola! Me interesa este producto: ${product.name} (${formatCOP(product.final_price)}). ${siteUrl(path)}`,
  )
  const buyNowUrl = whatsappUrl(
    settings.whatsapp_number,
    buildOrderMessage([{ name: product.name, unitPrice: product.final_price, quantity }], {}, settings.store_name, siteUrl(path)),
  )

  const addToCart = () => {
    add(product, quantity)
    setQuantity(1)
    open()
  }

  const description = product.description?.trim() || `${product.name} en TEKKObuy.com.`

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 pb-28 pt-4 sm:space-y-20 sm:pt-6 sm:px-6 md:pb-10">
      <Seo
        title={`${product.name} · ${formatCOP(product.final_price)} | TEKKObuy.com`}
        description={`${onSale ? `Antes ${formatCOP(product.price)}, hoy ${formatCOP(product.final_price)}. ` : ''}${description} Pídelo por WhatsApp.`}
        path={path}
        image={product.images[0]}
        type="product"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description,
            image: product.images.length ? product.images : undefined,
            sku: product.id,
            category: category?.name,
            offers: {
              '@type': 'Offer',
              url: siteUrl(path),
              priceCurrency: 'COP',
              price: product.final_price,
              availability: soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
              ...(promoEnds ? { priceValidUntil: promoEnds.toISOString().slice(0, 10) } : {}),
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl('/') },
              ...(category ? [{ '@type': 'ListItem', position: 2, name: category.name, item: siteUrl(`/categoria/${category.slug}`) }] : []),
              { '@type': 'ListItem', position: category ? 3 : 2, name: product.name, item: siteUrl(path) },
            ],
          },
        ]}
      />

      <div className="space-y-5">
        <nav aria-label="Ruta" className="flex flex-wrap items-center gap-2 text-sm text-ink-mute">
          <Link to="/" className="hover:text-ink">Inicio</Link>
          <span aria-hidden>/</span>
          {category ? (
            <Link to={`/categoria/${category.slug}`} className="hover:text-ink">{category.name}</Link>
          ) : (
            <Link to="/catalogo" className="hover:text-ink">Catálogo</Link>
          )}
          <span aria-hidden>/</span>
          <span className="min-w-0 max-w-full truncate text-ink-soft" aria-current="page">{product.name}</span>
        </nav>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
          {/* Galería */}
          <div className="space-y-3 md:sticky md:top-24 md:self-start">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-space-700 bg-space-800">
              {!current ? (
                <ProductImage alt={product.name} />
              ) : current.type === 'image' ? (
                <ProductImage src={current.src} alt={product.name} eager />
              ) : (
                <video key={current.src} src={current.src} controls autoPlay muted loop playsInline className="h-full w-full bg-black object-contain" />
              )}
              {product.promo_active && (
                <span className="absolute left-3 top-3 rounded-md bg-star-500 px-2.5 py-1 font-mono text-xs font-medium uppercase text-star-950">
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
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-[border-color,opacity] duration-150 ${i === active ? 'border-star-500' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    aria-label={m.type === 'video' ? `Ver video ${i + 1}` : `Ver foto ${i + 1}`}
                    aria-pressed={i === active}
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
          <div className="space-y-5 sm:space-y-7">
            <div className="space-y-4">
              <h1 className="type-page break-words">{product.name}</h1>
              <Price product={product} size="lg" />
              {onSale && (
                <p className="text-sm font-medium text-star-ink">
                  Ahorras {formatCOP(product.price - product.final_price)}
                  {promoEnds && ` · Precio válido hasta el ${promoEnds.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}`}
                </p>
              )}
              {lowStock && (
                <p className="inline-flex items-center gap-2 rounded-lg border border-star-500/30 bg-star-500/10 px-3 py-1.5 text-sm text-star-ink">
                  Solo {product.stock === 1 ? 'queda 1 unidad' : `quedan ${product.stock} unidades`}
                </p>
              )}
            </div>

            <div className="surface space-y-4 p-5">
              {soldOut ? (
                <p className="text-ink-soft">Agotado por ahora. Escríbenos y te avisamos cuando vuelva.</p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center rounded-xl border border-space-600" role="group" aria-label="Cantidad">
                      <button type="button" className="flex h-11 w-11 items-center justify-center text-ink-soft hover:text-ink disabled:opacity-40" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="Quitar una unidad">
                        <MinusIcon width={16} height={16} />
                      </button>
                      <span className="w-8 text-center font-mono" aria-live="polite">{quantity}</span>
                      <button type="button" className="flex h-11 w-11 items-center justify-center text-ink-soft hover:text-ink disabled:opacity-40" onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} disabled={quantity >= maxQty} aria-label="Agregar una unidad">
                        <PlusIcon width={16} height={16} />
                      </button>
                    </div>
                    <button type="button" className="btn-primary flex-1" onClick={addToCart}>
                      Agregar al carrito<span className="hidden font-mono font-normal sm:inline">· {formatCOP(product.final_price * quantity)}</span>
                    </button>
                  </div>
                  {settings.whatsapp_number && (
                    <a href={buyNowUrl} target="_blank" rel="noreferrer" className="btn-whatsapp w-full">
                      <WhatsAppIcon /> Pedir ahora por WhatsApp
                    </a>
                  )}
                </>
              )}
              {soldOut && settings.whatsapp_number && (
                <a href={askUrl} target="_blank" rel="noreferrer" className="btn-ghost w-full">
                  <WhatsAppIcon className="text-whatsapp" /> Avísame cuando vuelva
                </a>
              )}
              <ul className="space-y-1.5 border-t border-space-700 pt-4 text-sm text-ink-mute">
                <li className="flex gap-2"><CheckIcon width={16} height={16} className="mt-0.5 shrink-0 text-star-ink" /> Confirmas pago y entrega por WhatsApp antes de pagar.</li>
                <li className="flex gap-2"><CheckIcon width={16} height={16} className="mt-0.5 shrink-0 text-star-ink" /> No necesitas crear una cuenta.</li>
              </ul>
            </div>

            {product.description && (
              <div className="space-y-2">
                <h2 className="eyebrow">Descripción</h2>
                <div className="max-w-prose whitespace-pre-line leading-relaxed text-ink-soft">{product.description}</div>
              </div>
            )}

            {!soldOut && settings.whatsapp_number && (
              <a href={askUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm text-ink-soft underline decoration-space-600 underline-offset-4 hover:text-ink hover:decoration-ink-mute">
                ¿Tienes dudas? Pregúntanos por WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="space-y-6" aria-labelledby="related-title">
          <h2 id="related-title" className="type-section">También te puede gustar</h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Barra fija en móvil: el precio y la acción principal siempre a mano */}
      {!soldOut && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-space-700 bg-space-950/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-ink-mute">{product.name}</p>
              <p className={`font-mono text-lg font-medium leading-tight ${onSale ? 'text-star-ink' : ''}`}>{formatCOP(product.final_price)}</p>
            </div>
            <button type="button" className="btn-primary shrink-0" onClick={addToCart}>Agregar al carrito</button>
          </div>
        </div>
      )}
    </div>
  )
}
