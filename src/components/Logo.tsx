import { Link } from 'react-router-dom'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`group flex items-center gap-2 ${className}`} aria-label="PideYa.shop, inicio">
      <svg viewBox="0 0 64 64" className="h-9 w-9 transition group-hover:rotate-12" aria-hidden>
        <defs>
          <radialGradient id="logo-planet" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#f0abfc" />
            <stop offset=".5" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#1e1b4b" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="17" fill="url(#logo-planet)" />
        <ellipse cx="32" cy="32" rx="29" ry="8.5" fill="none" stroke="#67e8f9" strokeWidth="3" transform="rotate(-20 32 32)" />
        <circle cx="54" cy="12" r="2" fill="#fde68a" />
      </svg>
      <span className="font-display text-lg font-extrabold tracking-wide">
        PideYa<span className="text-gradient">.shop</span>
      </span>
    </Link>
  )
}
