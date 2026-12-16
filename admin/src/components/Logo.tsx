/** Logotipo TEKKObuy.com (misma marca que la tienda): "TE" cromado, "KK" azul y la "O" de encendido. */
export function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className={`flex items-center font-display font-extrabold uppercase leading-none tracking-[-0.02em] ${small ? 'text-lg' : 'text-3xl'}`}>
      <span className="inline-flex -skew-x-[10deg] items-center">
        <span className="logo-chrome">TE</span>
        <span className="logo-electric">KK</span>
        <svg viewBox="0 0 32 32" className="ml-[0.04em] h-[1em] w-[1em]" aria-hidden>
          <defs>
            <linearGradient id="tekko-power-admin" gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="0" y2="29">
              <stop offset="0" stopColor="#8fdcff" />
              <stop offset=".55" stopColor="#1e9bff" />
              <stop offset="1" stopColor="#0a4fd6" />
            </linearGradient>
          </defs>
          <path d="M10.2 8.6a10 10 0 1 0 11.6 0" fill="none" stroke="url(#tekko-power-admin)" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M16 4.5v10" fill="none" stroke="url(#tekko-power-admin)" strokeWidth="3.8" strokeLinecap="round" />
        </svg>
      </span>
      <span className="ml-[0.12em] text-[0.62em] normal-case tracking-[-0.01em] text-star-ink">buy.com</span>
    </div>
  )
}
