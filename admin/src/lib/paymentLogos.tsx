import type { SVGProps } from 'react'

// Copia de los logos SVG de la tienda (src/components/PaymentLogos.tsx). Mantener iguales.
// Se usan como vista previa cuando un medio de pago aún no tiene foto de logo.

type LogoProps = SVGProps<SVGSVGElement>

export function BreBLogo(p: LogoProps) {
  return (
    <svg viewBox="0 0 160 56" role="img" aria-label="Bre-B" {...p}>
      <defs>
        <linearGradient id="breb-grad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#1f3dff" />
          <stop offset="0.55" stopColor="#1a8cff" />
          <stop offset="1" stopColor="#14e07a" />
        </linearGradient>
      </defs>
      <text x="80" y="40" textAnchor="middle" fontFamily="'Bricolage Grotesque', 'Onest', sans-serif" fontWeight="800" fontSize="38" letterSpacing="-1.5" fill="url(#breb-grad)">
        Bre-B
      </text>
    </svg>
  )
}

export function NequiLogo(p: LogoProps) {
  return (
    <svg viewBox="0 0 160 56" role="img" aria-label="Nequi" {...p}>
      <text x="112" y="40" textAnchor="end" fontFamily="'Onest', sans-serif" fontWeight="800" fontSize="36" letterSpacing="-1" fill="#200020">
        Nequ
      </text>
      {/* La "i" con su cuadro rosado, el gesto más reconocible de la marca */}
      <rect x="116" y="15" width="7.5" height="25" rx="1.5" fill="#200020" />
      <rect x="115" y="3" width="9.5" height="9.5" rx="2" fill="#da0081" />
    </svg>
  )
}

export function BancolombiaLogo(p: LogoProps) {
  return (
    <svg viewBox="0 0 200 56" role="img" aria-label="Bancolombia" {...p}>
      <g transform="translate(8 12)">
        <path d="M2 6 L22 0 L22 6 L2 12 Z" fill="#2c2a29" />
        <path d="M2 18 L30 10 L30 16 L2 24 Z" fill="#2c2a29" />
        <path d="M2 30 L38 20 L38 26 L2 36 Z" fill="#fdda24" />
      </g>
      <text x="54" y="36" fontFamily="'Onest', sans-serif" fontWeight="700" fontSize="22" letterSpacing="-0.6" fill="#2c2a29">
        Bancolombia
      </text>
    </svg>
  )
}

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

const builtin: Record<string, (p: LogoProps) => React.JSX.Element> = {
  breb: BreBLogo,
  nequi: NequiLogo,
  bancolombia: BancolombiaLogo,
}

/** El SVG incluido para Bre-B, Nequi o Bancolombia, o `fallback` si el nombre no es uno de ellos. */
export function BuiltinPaymentLogo({ name, className, fallback = null }: { name: string; className?: string; fallback?: React.ReactNode }) {
  const Svg = builtin[normalize(name)]
  return Svg ? <Svg className={className} /> : <>{fallback}</>
}
