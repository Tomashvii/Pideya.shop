/** Imagen del producto o, si no tiene, un planeta generado a partir del nombre. */
export function ProductImage({ src, alt, className = '', eager = false }: { src?: string | null; alt: string; className?: string; eager?: boolean }) {
  if (src)
    return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`h-full w-full object-cover ${className}`} />
  return <PlanetPlaceholder seed={alt} className={className} />
}

const palettes = [
  ['#ffe2b0', '#c98a2e', '#1a1206'],
  ['#dfe9ff', '#5b7fb0', '#0b1424'],
  ['#f3f4f6', '#7b8496', '#111726'],
  ['#ffd2b8', '#b5603a', '#1c0f0a'],
  ['#c9f0e4', '#3f8f7c', '#08201b'],
]

function PlanetPlaceholder({ seed, className }: { seed: string; className: string }) {
  const hash = [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  const [light, mid, dark] = palettes[hash % palettes.length]
  const tilt = (hash % 50) - 25
  const id = `pl-${hash}`
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-space-800 ${className}`}
      role="img"
      aria-label={seed}
    >
      <svg viewBox="0 0 100 100" className="h-1/2 w-1/2 opacity-90" aria-hidden>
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
        <circle cx="80" cy="15" r="1.5" fill="#ffb23f" />
      </svg>
    </div>
  )
}
