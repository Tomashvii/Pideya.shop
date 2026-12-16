import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { Logo } from './Logo'
import { SalesButton } from './SalesButton'
import { ThemeToggle } from './ThemeToggle'

const links = [
  { to: '/productos', label: 'Productos' },
  { to: '/categorias', label: 'Categorías' },
  { to: '/pagos', label: 'Medios de pago' },
  { to: '/ajustes', label: 'Ajustes' },
]

export function Layout() {
  const { session, signOut } = useAuth()
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-space-700 bg-space-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Logo small />
          <span className="badge bg-star-500/20 text-star-ink">Admin</span>
          <nav className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
            {links.map(l => (
              <NavLink key={l.to} to={l.to}
                className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-space-800 text-ink' : 'text-ink-mute hover:text-ink'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className="mr-1 hidden max-w-56 truncate text-ink-mute md:inline">{session?.user.email}</span>
            <SalesButton />
            <ThemeToggle />
            <button className="btn-ghost !py-1.5" onClick={signOut}>Salir</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6"><Outlet /></main>
    </div>
  )
}
