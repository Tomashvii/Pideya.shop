import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { discountPercent } from '../lib/format'
import type { Product } from '../lib/types'
import { CheckIcon, PlayIcon, PlusIcon } from './Icons'
import { Price } from './Price'
import { ProductImage } from './ProductMedia'

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)
  const soldOut = product.stock === 0
  const onSale = product.promo_active && product.final_price < product.price
  const lowStock = product.stock != null && product.stock > 0 && product.stock <= 5

  useEffect(() => {
    if (!added) return
    const id = setTimeout(() => setAdded(false), 1400)
    return () => clearTimeout(id)
  }, [added])

  const badge = soldOut
    ? { text: 'Agotado', cls: 'bg-space-700 text-ink-soft' }
    : product.promo_active
      ? { text: product.promo_label || (onSale ? `-${discountPercent(product.price, product.final_price)}%` : 'Promo'), cls: 'bg-star-500 text-star-950' }
      : null

  return (
    <article className="group relative flex h-full flex-col">
      <Link
        to={`/producto/${product.slug}`}
        className="relative block aspect-[4/5] overflow-hidden rounded-2xl border border-space-700 bg-space-800"
      >
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          className={`transition-transform duration-500 ease-[var(--ease-out-quart)] [@media(hover:hover)]:group-hover:scale-[1.03] ${soldOut ? 'opacity-50' : ''}`}
        />
        {badge && (
          <span className={`absolute left-2.5 top-2.5 rounded-md px-2 py-1 font-mono text-[0.6875rem] font-medium uppercase leading-none tracking-[0.08em] ${badge.cls}`}>
            {badge.text}
          </span>
        )}
        {product.videos.length > 0 && (
          <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 font-mono text-[0.6875rem] leading-none text-white">
            <PlayIcon width={10} height={10} /> Video
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-0.5 pt-3">
        <Link to={`/producto/${product.slug}`} className="line-clamp-2 text-[0.9375rem] font-medium leading-snug tracking-[-0.005em] text-ink transition-colors hover:text-star-ink">
          {product.name}
        </Link>
        {lowStock && <p className="font-mono text-xs text-star-ink">Quedan {product.stock}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <Price product={product} />
          <button
            type="button"
            disabled={soldOut}
            onClick={() => {
              add(product)
              setAdded(true)
            }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-[background-color,border-color,transform] duration-150 active:scale-95 disabled:opacity-40 ${
              added
                ? 'border-whatsapp/50 bg-whatsapp/15 text-whatsapp'
                : 'border-star-500 bg-star-500 text-star-950 sm:border-space-600 sm:bg-transparent sm:text-ink sm:hover:border-star-500 sm:hover:bg-star-500 sm:hover:text-star-950'
            }`}
            aria-label={added ? `${product.name} agregado al carrito` : `Agregar ${product.name} al carrito`}
          >
            {added ? <CheckIcon /> : <PlusIcon />}
          </button>
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
