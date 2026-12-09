import type { SVGProps } from 'react'

/*
  Logos de los medios de pago, dibujados en SVG con los colores de cada marca.
  Si el cliente consigue los archivos oficiales, basta con cambiar estos SVG por <img>.
  - Bre-B: degradado de azul a verde eléctrico (manual de identidad del Banco de la República).
  - Nequi: morado oscuro con acento rosado.
  - Bancolombia: símbolo de tres barras y amarillo de marca.
*/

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

export const paymentMethods = [
  { id: 'breb', name: 'Bre-B', Logo: BreBLogo, detail: 'Transferencia inmediata con tu llave, desde cualquier banco o billetera.' },
  { id: 'nequi', name: 'Nequi', Logo: NequiLogo, detail: 'Pagas desde la app en segundos, a cualquier hora.' },
  { id: 'bancolombia', name: 'Bancolombia', Logo: BancolombiaLogo, detail: 'Transferencia a cuenta o pago con código QR.' },
] as const

/** Fila compacta de logos (pie de página, carrito). */
export function PaymentLogoRow({ className = '' }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="Medios de pago aceptados">
      {paymentMethods.map(({ id, name, Logo }) => (
        <li key={id} className="flex h-9 w-[84px] items-center justify-center rounded-lg bg-white px-2 ring-1 ring-black/5" title={name}>
          <Logo className="h-6 w-full" />
        </li>
      ))}
    </ul>
  )
}
