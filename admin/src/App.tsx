import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import { ToastProvider } from './components/Toast'
import { Starfield } from './components/Starfield'
import { Layout } from './components/Layout'
import { Login } from './pages/Login'
import { Products } from './pages/Products'
import { ProductForm } from './pages/ProductForm'
import { Categories } from './pages/Categories'
import { Settings } from './pages/Settings'
import { PaymentMethods } from './pages/PaymentMethods'
import { SparkIcon } from './components/Icons'

function RequireAdmin() {
  const { session, isAdmin, loading } = useAuth()
  if (loading) return <div className="flex min-h-screen items-center justify-center gap-2 text-ink-mute animate-pulse"><SparkIcon className="text-star-ink" /> Conectando…</div>
  if (!session || !isAdmin) return <Navigate to="/login" replace />
  return <Outlet />
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Starfield />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAdmin />}>
              <Route element={<Layout />}>
                <Route path="/productos" element={<Products />} />
                <Route path="/productos/nuevo" element={<ProductForm />} />
                <Route path="/productos/:id" element={<ProductForm key="edit" />} />
                <Route path="/categorias" element={<Categories />} />
                <Route path="/pagos" element={<PaymentMethods />} />
                <Route path="/ajustes" element={<Settings />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/productos" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
