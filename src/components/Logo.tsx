import { Link } from 'react-router-dom'

/** Marca: botón de encendido en azul eléctrico (la "O" de TEKKO). */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="tekko-power" gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="0" y2="29">
          <stop offset="0" stopColor="#8fdcff" />
          <stop offset=".55" stopColor="#1e9bff" />
          <stop offset="1" stopColor="#0a4fd6" />
        </linearGradient>
      </defs>
      <path d="M10.2 8.6a10 10 0 1 0 11.6 0" fill="none" stroke="url(#tekko-power)" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M16 4.5v10" fill="none" stroke="url(#tekko-power)" strokeWidth="3.8" strokeLinecap="round" />
    </svg>
  )
}

/** Logotipo TEKKObuy.com: "TE" cromado, "KK" azul eléctrico y la "O" como botón de encendido. */
export function Wordmark({ className = 'text-[1.35rem]' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center font-display font-extrabold uppercase leading-none tracking-[-0.02em] ${className}`}>
      <span className="inline-flex -skew-x-[10deg] items-center">
        <span className="logo-chrome">TE</span>
        <span className="logo-electric">KK</span>
        <LogoMark className="ml-[0.04em] h-[1em] w-[1em] drop-shadow-[0_0_6px_rgb(30_155_255/0.55)]" />
      </span>
      <span className="ml-[0.12em] text-[0.62em] normal-case tracking-[-0.01em] text-star-ink">buy.com</span>
    </span>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex min-h-11 items-center ${className}`} aria-label="TEKKObuy.com, inicio">
      <Wordmark />
    </Link>
  )
}
