import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Proyecto Supabase de PideYa.shop. La URL y la clave anon son públicas (las protege RLS),
// así que sirven de valor por defecto. Para migrar al Supabase del cliente basta con
// definir VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en el hosting o en .env.local.
const DEFAULT_URL = 'https://dgeeswytppauafyoghfq.supabase.co'
const DEFAULT_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRnZWVzd3l0cHBhdWFmeW9naGZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNzA4MDYsImV4cCI6MjExMTc0NjgwNn0.vtKJSivCOOCQOvtmh1F2DqfzLDd7PIR2UTNtVAmHV2I'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_URL
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || DEFAULT_ANON_KEY

/**
 * Modo demo: muestra los productos de ejemplo de demoData.ts en vez del catálogo real.
 * Se activa solo a propósito con VITE_DEMO_MODE=true (npm run dev:demo / build:demo).
 */
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

export const supabase: SupabaseClient | null = isDemoMode ? null : createClient(url, anonKey)
