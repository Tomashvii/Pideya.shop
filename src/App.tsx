import { useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { CartDrawer } from './components/CartDrawer'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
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
    <BrowserRouter>
      <StoreProvider>
        <CartProvider>
          <ScrollToTop />
          <div className="starfield" aria-hidden />
          {isDemoMode && (
            <div className="bg-amber-400/15 px-4 py-1.5 text-center text-xs text-amber-200">
              Modo demo: productos de ejemplo. Configura Supabase en el archivo .env para ver el catálogo real.
            </div>
          )}
          <Header />
          <main className="mx-auto max-w-7xl px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalogo" element={<CatalogPage />} />
              <Route path="/categoria/:slug" element={<CatalogPage />} />
              <Route path="/producto/:slug" element={<ProductPage />} />
              <Route
                path="*"
                element={
                  <EmptyState title="Página perdida en el espacio">
                    <Link to="/" className="btn-primary">Volver al inicio</Link>
                  </EmptyState>
                }
              />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </StoreProvider>
    </BrowserRouter>
  )
}
