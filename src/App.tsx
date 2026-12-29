import { useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { CartBar } from './components/CartBar'
import { CartDrawer } from './components/CartDrawer'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Seo } from './components/Seo'
import { EmptyState } from './components/States'
import { CartProvider } from './context/CartContext'
import { StoreProvider } from './context/StoreContext'
import { isDemoMode } from './lib/supabase'
import { CatalogPage } from './pages/CatalogPage'
import { HomePage } from './pages/HomePage'
import { ProductPage } from './pages/ProductPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <StoreProvider>
        <CartProvider>
          <ScrollToTop />
          <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-star-500 focus:px-4 focus:py-2 focus:text-star-950">
            Saltar al contenido
          </a>
          <div className="starfield" aria-hidden />
          {isDemoMode && (
            <div className="border-b border-space-700/60 bg-space-900 px-4 py-1.5 text-center font-mono text-xs text-ink-mute">
              Versión de demostración: productos de ejemplo para mostrar cómo se ve la tienda con un catálogo grande.
            </div>
          )}
          <Header />
          <main id="contenido">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalogo" element={<CatalogPage />} />
              <Route path="/categoria/:slug" element={<CatalogPage />} />
              <Route path="/producto/:slug" element={<ProductPage />} />
              <Route
                path="*"
                element={
                  <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
                    <Seo title="Página no encontrada · TEKKObuy.com" description="Esta página no existe." path="/404" noindex />
                    <EmptyState title="Esta página se perdió en el espacio">
                      <Link to="/" className="btn-primary">Volver al inicio</Link>
                    </EmptyState>
                  </div>
                }
              />
            </Routes>
          </main>
          <Footer />
          <CartBar />
          <CartDrawer />
        </CartProvider>
      </StoreProvider>
    </BrowserRouter>
  )
}
