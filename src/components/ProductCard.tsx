import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import type { Product } from '../lib/types'
import { PlusIcon, PlayIcon } from './Icons'
import { Price } from './Price'
import { ProductImage } from './ProductMedia'

export function ProductCard({ product }: { product: Product }) {
  const { add, open } = useCart()
  const soldOut = product.stock === 0

  return (
    <article className="glass group relative flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:border-nebula-400/50 hover:shadow-xl hover:shadow-nebula-500/20">
      <Link to={`/producto/${product.slug}`} className="relative block aspect-square overflow-hidden">
        <ProductImage src={product.images[0]} alt={product.name} className="transition duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
          {product.promo_active && (
            <span className="rounded-full bg-gradient-to-r from-fuchsia-500 to-nebula-500 px-2.5 py-0.5 text-xs font-bold text-white shadow">
              {product.promo_label || 'Promo'}
            </span>
          )}
          {soldOut && <span className="rounded-full bg-slate-700 px-2.5 py-0.5 text-xs font-semibold">Agotado</span>}
        </div>
        {product.videos.length > 0 && (
          <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-space-950/70 text-white" title="Tiene video">
            <PlayIcon width={14} height={14} />
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link to={`/producto/${product.slug}`} className="line-clamp-2 font-medium leading-snug hover:text-nebula-400">
          {product.name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2">
          <Price product={product} />
          <button
            type="button"
            disabled={soldOut}
            onClick={() => {
              add(product)
              open()
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-nebula-500 to-cosmic-400 text-white shadow-lg shadow-nebula-500/30 transition hover:scale-110 disabled:opacity-40 disabled:hover:scale-100"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            <PlusIcon />
          </button>
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  )
}
