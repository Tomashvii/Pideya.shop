import { discountPercent, formatCOP } from '../lib/format'
import type { Product } from '../lib/types'

export function Price({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const big = size === 'lg'
  const onSale = product.promo_active && product.final_price < product.price
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-mono tabular-nums">
      <span className={`font-medium ${onSale ? 'text-star-500' : 'text-ink'} ${big ? 'text-3xl tracking-tight' : 'text-[0.95rem]'}`}>
        {formatCOP(product.final_price)}
      </span>
      {onSale && (
        <>
          <s className={`text-ink-mute ${big ? 'text-base' : 'text-xs'}`}>{formatCOP(product.price)}</s>
          {big && <span className="rounded-md bg-star-500/15 px-1.5 py-0.5 text-sm text-star-400">-{discountPercent(product.price, product.final_price)}%</span>}
        </>
      )}
    </div>
  )
}
