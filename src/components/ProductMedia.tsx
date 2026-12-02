/** Imagen del producto o, si no tiene, un planeta generado a partir del nombre. */
export function ProductImage({ src, alt, className = '' }: { src?: string | null; alt: string; className?: string }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />
  return <PlanetPlaceholder seed={alt} className={className} />
}

const palettes = [
  ['#f0abfc', '#a855f7', '#1e1b4b'],
  ['#a5f3fc', '#0891b2', '#0c1a3a'],
  ['#fde68a', '#f97316', '#3b0a2a'],
  ['#bbf7d0', '#10b981', '#022c22'],
  ['#fecdd3', '#e11d48', '#2a0a1a'],
  ['#c7d2fe', '#6366f1', '#111036'],
]

function PlanetPlaceholder({ seed, className }: { seed: string; className: string }) {
  const hash = [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  const [light, mid, dark] = palettes[hash % palettes.length]
  const tilt = (hash % 50) - 25
  const id = `pl-${hash}`
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-space-800 to-space-950 ${className}`}
      role="img"
      aria-label={seed}
    >
      <svg viewBox="0 0 100 100" className="h-3/5 w-3/5 animate-float" aria-hidden>
        <defs>
          <radialGradient id={id} cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor={light} />
            <stop offset=".55" stopColor={mid} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="26" fill={`url(#${id})`} />
        {hash % 2 === 0 && (
          <ellipse cx="50" cy="50" rx="44" ry="11" fill="none" stroke={light} strokeOpacity=".7" strokeWidth="2.5" transform={`rotate(${tilt} 50 50)`} />
        )}
        <circle cx="15" cy="18" r="1.2" fill="#fff" />
        <circle cx="85" cy="80" r="1" fill="#fff" />
        <circle cx="80" cy="15" r="1.5" fill="#fde68a" />
      </svg>
    </div>
  )
}
