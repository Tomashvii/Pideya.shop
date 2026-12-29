import { useMemo } from 'react'
import { useCart } from '../context/CartContext'
import { useStore } from '../context/StoreContext'
import type { CartItem } from './types'

/** Carrito con los precios del catálogo actual, separando los productos que ya no están disponibles. */
export function useAvailableCart() {
  const cart = useCart()
  const { products, loading } = useStore()

  return useMemo(() => {
    const items: CartItem[] = []
    const unavailable: CartItem[] = []
    const byId = new Map(products.map((p) => [p.id, p]))
    for (const item of cart.items) {
      const p = byId.get(item.productId)
      if (loading) items.push(item)
      else if (!p || p.stock === 0) unavailable.push(item)
      else items.push({ ...item, unitPrice: p.final_price, name: p.name, image: p.images[0] ?? item.image })
    }
    return {
      items,
      unavailable,
      count: items.reduce((n, i) => n + i.quantity, 0),
      total: items.reduce((n, i) => n + i.unitPrice * i.quantity, 0),
    }
  }, [cart.items, products, loading])
}
