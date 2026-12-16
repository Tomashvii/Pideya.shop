import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchCategories, fetchProducts, fetchSettings } from '../lib/api'
import type { Category, Product, StoreSettings } from '../lib/types'

interface StoreState {
  categories: Category[]
  products: Product[]
  settings: StoreSettings
  loading: boolean
  error: string | null
}

const StoreContext = createContext<StoreState | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>({
    categories: [],
    products: [],
    settings: { whatsapp_number: '', store_name: 'TEKKObuy.com', hero_video: '' },
    loading: true,
    error: null,
  })

  useEffect(() => {
    let alive = true
    Promise.all([fetchCategories(), fetchProducts(), fetchSettings()])
      .then(([categories, products, settings]) => {
        if (alive) setState({ categories, products, settings, loading: false, error: null })
      })
      .catch((err: unknown) => {
        console.error(err)
        if (alive)
          setState((s) => ({ ...s, loading: false, error: 'No pudimos cargar el catálogo. Intenta de nuevo en un momento.' }))
      })
    return () => {
      alive = false
    }
  }, [])

  return <StoreContext.Provider value={state}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider')
  return ctx
}
