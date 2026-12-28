// Genera dist/sitemap.xml y dist/robots.txt después del build.
// Usa VITE_SITE_URL (dominio público) o, en Vercel, el dominio de producción del proyecto.
// Incluye cada categoría y producto activo del mismo Supabase que usa la tienda.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

function loadEnv() {
  const env = { ...process.env }
  for (const file of ['.env', '.env.production', '.env.local']) {
    if (!existsSync(file)) continue
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && env[m[1]] === undefined) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
    }
  }
  return env
}

const env = loadEnv()
const vercelHost = env.VERCEL_PROJECT_PRODUCTION_URL
const site = (env.VITE_SITE_URL || (vercelHost ? `https://${vercelHost}` : '')).replace(/\/$/, '')

// Mismos valores por defecto que la tienda, para no repetir la clave aquí.
const storeConfig = readFileSync('src/lib/supabase.ts', 'utf8')
const defaultOf = (name) => storeConfig.match(new RegExp(`${name} =\\s*'([^']+)'`))?.[1]
const supabaseUrl = env.VITE_SUPABASE_URL || defaultOf('DEFAULT_URL')
const supabaseKey = env.VITE_SUPABASE_ANON_KEY || defaultOf('DEFAULT_ANON_KEY')
const today = new Date().toISOString().slice(0, 10)

if (!site) {
  console.warn('[sitemap] VITE_SITE_URL no está definido: se omite sitemap.xml')
  writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\n')
  process.exit(0)
}

const urls = [
  { loc: '/', priority: '1.0' },
  { loc: '/catalogo', priority: '0.8' },
]

async function rest(path) {
  const res = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
  })
  if (!res.ok) throw new Error(`${res.status} ${path}`)
  return res.json()
}

if (supabaseUrl && supabaseKey) {
  try {
    const [cats, prods] = await Promise.all([rest('categories?select=slug'), rest('products_public?select=slug,created_at')])
    for (const c of cats) urls.push({ loc: `/categoria/${c.slug}`, priority: '0.7' })
    for (const p of prods) urls.push({ loc: `/producto/${p.slug}`, priority: '0.6', lastmod: String(p.created_at).slice(0, 10) })
  } catch (err) {
    console.warn('[sitemap] No se pudieron leer productos de Supabase:', err.message)
  }
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${esc(site + u.loc)}</loc><lastmod>${u.lastmod || today}</lastmod><priority>${u.priority}</priority></url>`)
  .join('\n')}
</urlset>
`
writeFileSync('dist/sitemap.xml', xml)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
console.log(`[sitemap] ${urls.length} URLs escritas en dist/sitemap.xml`)
