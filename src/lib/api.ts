import { supabase } from './supabase'
import { demoCategories, demoProducts } from './demoData'
import type { Category, Product, StoreSettings } from './types'

const FALLBACK_WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '573000000000'

const HERO_VIDEO = (import.meta.env.VITE_HERO_VIDEO_URL as string | undefined) || ''

const toProduct = (row: Record<string, unknown>): Product => ({
  ...(row as unknown as Product),
  price: Number(row.price),
  promo_price: row.promo_price == null ? null : Number(row.promo_price),
  final_price: Number(row.final_price),
  images: (row.images as string[] | null) ?? [],
  videos: (row.videos as string[] | null) ?? [],
})

export async function fetchCategories(): Promise<Category[]> {
  if (!supabase) return demoCategories
  const { data, error } = await supabase
    .from('categories')
    .select('id,name,slug,icon,sort_order')
    .order('sort_order')
    .order('name')
  if (error) throw error
  return data ?? []
}

export async function fetchProducts(): Promise<Product[]> {
  if (!supabase) return demoProducts
  const { data, error } = await supabase
    .from('products_public')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map(toProduct)
}

export async function fetchSettings(): Promise<StoreSettings> {
  const defaults: StoreSettings = { whatsapp_number: FALLBACK_WHATSAPP, store_name: 'TEKKObuy.com', hero_video: HERO_VIDEO }
  if (!supabase) return defaults
  const { data, error } = await supabase.from('settings').select('key,value')
  if (error) return defaults
  const map = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]))
  return {
    whatsapp_number: map.whatsapp_number || defaults.whatsapp_number,
    store_name: map.store_name || defaults.store_name,
    hero_video: map.hero_video || defaults.hero_video,
  }
}
