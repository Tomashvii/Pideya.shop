import { Link } from 'react-router-dom'

/** Marca: una órbita con una estrella que la recorre. */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <circle cx="16" cy="16" r="6.5" fill="#eef1f7" />
      <ellipse cx="16" cy="16" rx="14" ry="5.2" fill="none" stroke="#eef1f7" strokeOpacity=".55" strokeWidth="1.6" transform="rotate(-24 16 16)" />
      <circle cx="28.2" cy="10.6" r="2.4" fill="#ffb23f" />
    </svg>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex min-h-11 items-center gap-2 ${className}`} aria-label="PideYa.shop, inicio">
      <LogoMark />
      <span className="font-display text-[1.15rem] font-extrabold tracking-[-0.02em]">
        PideYa<span className="text-star-500">.shop</span>
      </span>
    </Link>
  )
}
