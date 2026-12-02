import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { CartIcon, SearchIcon } from './Icons'
import { Logo } from './Logo'

export function Header() {
  const { count, open } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')

  // Mantener el buscador sincronizado con la URL.
  useEffect(() => {
    setQuery(location.pathname === '/catalogo' ? (params.get('q') ?? '') : '')
  }, [location.pathname, params])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/catalogo?q=${encodeURIComponent(q)}` : '/catalogo')
  }

  const search = (
    <form onSubmit={submit} role="search" className="relative w-full">
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Busca en todo el universo..."
        aria-label="Buscar productos"
        className="input rounded-full py-2 pl-11"
      />
    </form>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-space-950/75 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Logo />
        <div className="hidden flex-1 md:block md:max-w-xl md:mx-auto">{search}</div>
        <button
          type="button"
          onClick={open}
          className="relative ml-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition hover:border-nebula-400 hover:bg-white/5 md:ml-0"
          aria-label={`Abrir carrito, ${count} productos`}
        >
          <CartIcon />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-500 to-nebula-500 px-1 text-xs font-bold">
              {count}
            </span>
          )}
        </button>
      </div>
      <div className="px-4 pb-3 md:hidden">{search}</div>
    </header>
  )
}
