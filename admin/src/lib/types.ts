export type ProductStatus = 'active' | 'discontinued'

export interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  sort_order: number
  created_at: string
}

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
  status: ProductStatus
  featured: boolean
  stock: number | null
  created_at: string
  updated_at: string
}

export type ProductInput = Omit<Product, 'id' | 'created_at' | 'updated_at'>
