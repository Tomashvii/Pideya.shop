import { useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatCOP } from '../lib/format'
import { useAvailableCart } from '../lib/useAvailableCart'
import { ArrowRightIcon } from './Icons'

/**
 * Barra fija en el celular con el total del carrito, para cerrar el pedido desde cualquier parte.
 * La página de producto ya tiene su propia barra de "Agregar al carrito".
 */
export function CartBar() {
  const { open } = useCart()
  const { count, total } = useAvailableCart()
  const { pathname } = useLocation()
  if (!count || pathname.startsWith('/producto/')) return null

  return (
    <div className="sticky bottom-0 z-20 border-t border-space-700 bg-space-950/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-ink-mute">{count} {count === 1 ? 'producto' : 'productos'}</p>
          <p className="font-mono text-lg font-medium leading-tight">{formatCOP(total)}</p>
        </div>
        <button type="button" className="btn-primary shrink-0" onClick={open}>
          Finalizar pedido <ArrowRightIcon width={18} height={18} />
        </button>
      </div>
    </div>
  )
}
