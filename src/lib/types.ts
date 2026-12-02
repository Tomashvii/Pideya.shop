// Tipos que reflejan el esquema de Supabase (ver supabase/migrations en la rama del panel admin).

export interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  sort_order: number
}

/** Fila de la vista `products_public` (solo productos activos). */
export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  promo_price: number | null
  promo_label: string | null
  promo_ends_at: string | null
  category_id: string | null
  images: string[]
  videos: string[]
  featured: boolean
  stock: number | null
  created_at: string
  promo_active: boolean
  final_price: number
}

export interface StoreSettings {
  whatsapp_number: string
  store_name: string
  /** URL de un video corto para el fondo de la portada (opcional). */
  hero_video: string
}

export interface CartItem {
  productId: string
  slug: string
  name: string
  unitPrice: number
  image: string | null
  quantity: number
}
