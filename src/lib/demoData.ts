// Datos de demostración: se usan solo cuando no hay credenciales de Supabase configuradas.
import type { Category, Product } from './types'

export const demoCategories: Category[] = [
  { id: 'c1', name: 'Tecnología', slug: 'tecnologia', icon: 'headphones', sort_order: 1 },
  { id: 'c2', name: 'Hogar', slug: 'hogar', icon: 'home', sort_order: 2 },
  { id: 'c3', name: 'Moda', slug: 'moda', icon: 'shirt', sort_order: 3 },
  { id: 'c4', name: 'Belleza', slug: 'belleza', icon: 'sparkles', sort_order: 4 },
  { id: 'c5', name: 'Juguetes', slug: 'juguetes', icon: 'gift', sort_order: 5 },
  { id: 'c6', name: 'Deportes', slug: 'deportes', icon: 'dumbbell', sort_order: 6 },
]

type Seed = [string, string, number, number | null, string | null, string, boolean]

const seeds: Seed[] = [
  ['Audífonos inalámbricos Nebula', 'c1', 129900, 99900, '-23%', 'Sonido envolvente, cancelación de ruido y 30 horas de batería.', true],
  ['Parlante bluetooth Órbita', 'c1', 89900, null, null, 'Resistente al agua, luces LED y conexión estéreo.', false],
  ['Smartwatch Cometa', 'c1', 159900, 139900, 'Oferta', 'Monitor de ritmo cardíaco, notificaciones y 7 días de batería.', true],
  ['Lámpara proyector de galaxia', 'c2', 74900, 59900, '-20%', 'Proyecta estrellas y nebulosas en tu habitación con control remoto.', true],
  ['Set de vasos térmicos', 'c2', 45900, null, null, 'Acero inoxidable, mantiene el frío 24 h y el calor 12 h.', false],
  ['Organizador multiuso', 'c2', 32900, null, null, 'Ideal para cocina, baño u oficina.', false],
  ['Tenis urbanos Andrómeda', 'c3', 189900, 149900, '-21%', 'Cómodos, livianos y con suela antideslizante.', true],
  ['Gorra bordada Saturno', 'c3', 39900, null, null, 'Ajustable, 100% algodón.', false],
  ['Kit de skincare Estelar', 'c4', 99900, 79900, '2x1', 'Limpiador, sérum y crema hidratante.', false],
  ['Perfume Supernova 100 ml', 'c4', 119900, null, null, 'Fragancia fresca de larga duración.', false],
  ['Cohete armable para niños', 'c5', 54900, null, null, 'Más de 200 piezas para construir y jugar.', false],
  ['Balón profesional Meteoro', 'c6', 69900, 55900, '-20%', 'Cosido a máquina, tamaño 5.', false],
  ['Botella deportiva 1 L', 'c6', 29900, null, null, 'Libre de BPA, con marcador de tiempo.', false],
]

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const demoProducts: Product[] = seeds.map(([name, cat, price, promo, label, description, featured], i) => ({
  id: `p${i + 1}`,
  name,
  slug: slugify(name),
  description,
  price,
  promo_price: promo,
  promo_label: label,
  promo_ends_at: null,
  category_id: cat,
  images: [],
  videos: [],
  featured,
  stock: null,
  created_at: new Date(Date.now() - i * 86400000).toISOString(),
  promo_active: promo !== null,
  final_price: promo ?? price,
}))
