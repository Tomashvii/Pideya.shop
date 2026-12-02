import { discountPercent, formatCOP } from '../lib/format'
import type { Product } from '../lib/types'

export function Price({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const big = size === 'lg'
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-bold text-white ${big ? 'text-3xl' : 'text-lg'}`}>{formatCOP(product.final_price)}</span>
      {product.promo_active && product.final_price < product.price && (
        <>
          <span className={`text-slate-400 line-through ${big ? 'text-lg' : 'text-sm'}`}>{formatCOP(product.price)}</span>
          <span className="text-sm font-semibold text-cosmic-400">-{discountPercent(product.price, product.final_price)}%</span>
        </>
      )}
    </div>
  )
}
