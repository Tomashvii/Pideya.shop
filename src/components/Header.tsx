import { useEffect, useRef, useState, type FormEvent } from 'react'
import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { CartIcon, SearchIcon } from './Icons'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  const { count, open } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const badge = useRef<HTMLSpanElement>(null)
  const prevCount = useRef(count)

  // Mantener el buscador sincronizado con la URL.
  useEffect(() => {
    setQuery(location.pathname === '/catalogo' ? (params.get('q') ?? '') : '')
  }, [location.pathname, params])

  // Confirmación visual al agregar: el contador da un pequeño salto.
  useEffect(() => {
    if (count > prevCount.current && badge.current) {
      badge.current.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }],
        { duration: 320, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' },
      )
    }
    prevCount.current = count
  }, [count])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/catalogo?q=${encodeURIComponent(q)}` : '/catalogo')
  }

  const search = (
    <form onSubmit={submit} role="search" className="relative w-full">
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="¿Qué estás buscando?"
        aria-label="Buscar productos"
        className="input py-2 pl-11"
      />
    </form>
  )

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center px-1 text-sm font-medium transition-colors ${isActive ? 'text-ink' : 'text-ink-mute hover:text-ink'}`

  return (
    <header className="sticky top-0 z-30 border-b border-space-700/70 bg-space-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-2.5 sm:px-6">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-5 lg:flex">
          <NavLink to="/catalogo" className={() => navClass({ isActive: location.pathname.startsWith('/catalogo') && params.get('promo') !== '1' || location.pathname.startsWith('/categoria') })}>Catálogo</NavLink>
          <NavLink to="/catalogo?promo=1" className={() => navClass({ isActive: location.pathname === '/catalogo' && params.get('promo') === '1' })}>Promociones</NavLink>
        </nav>
        <div className="hidden flex-1 md:block md:max-w-md md:ml-auto">{search}</div>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
        <ThemeToggle />
        <button
          type="button"
          onClick={open}
          className="relative flex h-11 items-center gap-2 rounded-xl border border-space-600 px-3 text-sm font-medium transition-colors hover:border-ink-mute"
          aria-label={`Abrir carrito, ${count} productos`}
        >
          <CartIcon />
          <span className="hidden sm:inline">Carrito</span>
          {count > 0 && (
            <span ref={badge} className="flex h-5 min-w-5 items-center justify-center rounded-full bg-star-500 px-1.5 font-mono text-xs font-medium text-star-950">
              {count}
            </span>
          )}
        </button>
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">{search}</div>
    </header>
  )
}
