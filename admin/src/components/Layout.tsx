import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { Logo } from './Logo'

const links = [
  { to: '/productos', label: '🪐 Productos' },
  { to: '/categorias', label: '🌌 Categorías' },
  { to: '/ajustes', label: '⚙️ Ajustes' },
]

export function Layout() {
  const { session, signOut } = useAuth()
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-space-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Logo small />
          <span className="badge bg-nebula-500/20 text-nebula-400">Admin</span>
          <nav className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
            {links.map(l => (
              <NavLink key={l.to} to={l.to}
                className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-slate-400 md:inline">{session?.user.email}</span>
            <button className="btn-ghost !py-1.5" onClick={signOut}>Salir</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6"><Outlet /></main>
    </div>
  )
}
