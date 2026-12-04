// Iconos SVG de categorías (trazo estilo Lucide).
// La columna `categories.icon` guarda la clave del icono (ej. "pill"). Si guarda otra cosa
// (un emoji antiguo, texto libre o nada), el icono se deduce del nombre/slug de la categoría.
// OJO: este archivo existe igual en src/lib (tienda) y admin/src/lib (panel). Mantenerlos iguales.
import type { ReactNode, SVGProps } from 'react'

export const CATEGORY_ICONS = {
  headphones: { label: 'Tecnología', d: <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" /> },
  phone: { label: 'Celulares', d: <><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M11 18h2" /></> },
  home: { label: 'Hogar', d: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M10 21v-6h4v6" /></> },
  shirt: { label: 'Moda', d: <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" /> },
  sparkles: { label: 'Belleza', d: <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></> },
  gem: { label: 'Accesorios', d: <><path d="M6 3h12l4 6-10 13L2 9Z" /><path d="M11 3 8 9l4 13 4-13-3-6" /><path d="M2 9h20" /></> },
  gift: { label: 'Juguetes y regalos', d: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" /></> },
  gamepad: { label: 'Videojuegos', d: <><rect x="2" y="6" width="20" height="12" rx="3" /><path d="M6 12h4M8 10v4M15 13h.01M18 11h.01" /></> },
  dumbbell: { label: 'Deportes', d: <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /> },
  pill: { label: 'Salud', d: <><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" /></> },
  utensils: { label: 'Cocina y comida', d: <><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" /></> },
  paw: { label: 'Mascotas', d: <><circle cx="11" cy="4" r="2" /><circle cx="18" cy="8" r="2" /><circle cx="20" cy="16" r="2" /><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.05Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" /></> },
  baby: { label: 'Bebés', d: <><path d="M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5" /><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1" /></> },
  book: { label: 'Libros y papelería', d: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /> },
  car: { label: 'Vehículos', d: <><path d="M5 17H3v-5l2-5h14l2 5v5h-2" /><path d="M3 12h18" /><circle cx="7.5" cy="17" r="2" /><circle cx="16.5" cy="17" r="2" /><path d="M9.5 17h5" /></> },
  wrench: { label: 'Herramientas', d: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /> },
  leaf: { label: 'Jardín y plantas', d: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></> },
  music: { label: 'Música', d: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></> },
  camera: { label: 'Fotografía', d: <><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></> },
  tag: { label: 'Ofertas', d: <><path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z" /><circle cx="7.5" cy="7.5" r="1.5" /></> },
  planet: { label: 'General', d: <><circle cx="12" cy="12" r="5.5" /><path d="M7.2 14.9C3.6 17 1.6 19 2.2 20.2c.9 1.7 6.6-.3 12.6-4.4s10-8.5 9.1-10.2c-.5-1-2.6-.9-5.4.1" /></> },
} satisfies Record<string, { label: string; d: ReactNode }>

export type CategoryIconKey = keyof typeof CATEGORY_ICONS

// Reglas para deducir el icono a partir de emojis antiguos o del nombre de la categoría.
const RULES: [RegExp, CategoryIconKey][] = [
  [/🎧|💻|🖥|tecno|electr|audio|audif|comput|gadget/, 'headphones'],
  [/📱|celular|movil|telefon|smartphone/, 'phone'],
  [/👟|👕|👗|moda|ropa|calzad|zapat|tenis|medias|vestu|bolso/, 'shirt'],
  [/💄|💅|bellez|cosmet|maquill|cuidado personal|perfum/, 'sparkles'],
  [/💍|⌚|joya|accesor|reloj|bisuter/, 'gem'],
  [/🎮|videojueg|gamer|consola/, 'gamepad'],
  [/🧸|🎁|juguet|regalo|nino|ninos/, 'gift'],
  [/⚽|🏋|deport|fitness|gym|ejercic/, 'dumbbell'],
  [/💊|🩺|^med|\bmed|salud|farma|droguer|vitamin/, 'pill'],
  [/🍳|🍔|cocina|comida|aliment|mercado|bebida|snack/, 'utensils'],
  [/🐶|🐱|🐾|mascota|perro|gato/, 'paw'],
  [/👶|bebe|infant/, 'baby'],
  [/📚|📖|libro|papeler|escolar|oficina/, 'book'],
  [/🚗|🏍|auto|carro|moto|vehic/, 'car'],
  [/🔧|🛠|herramient|ferreter/, 'wrench'],
  [/🌱|🪴|jardin|planta/, 'leaf'],
  [/🎵|🎸|musica|instrument/, 'music'],
  [/📷|foto|camara/, 'camera'],
  [/🏠|🛋|hogar|casa|decor|mueble/, 'home'],
  [/🏷|oferta|promo|descuento/, 'tag'],
]

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export function isCategoryIconKey(v: string | null | undefined): v is CategoryIconKey {
  return !!v && Object.prototype.hasOwnProperty.call(CATEGORY_ICONS, v)
}

/** Devuelve la clave de icono para una categoría: la guardada si es válida, si no la deducida. */
export function resolveCategoryIcon(icon: string | null | undefined, name = '', slug = ''): CategoryIconKey {
  if (isCategoryIconKey(icon)) return icon
  const text = normalize(`${icon ?? ''} ${slug} ${name}`)
  for (const [re, key] of RULES) if (re.test(text)) return key
  return 'planet'
}

export function CategoryIcon({
  icon,
  name,
  slug,
  ...props
}: { icon: string | null | undefined; name?: string; slug?: string } & SVGProps<SVGSVGElement>) {
  const key = resolveCategoryIcon(icon, name, slug)
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      {CATEGORY_ICONS[key].d}
    </svg>
  )
}
