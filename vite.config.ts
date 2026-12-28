import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** WhatsApp y Facebook ignoran las imágenes con ruta relativa: og:image necesita el dominio completo. */
function absoluteShareImage(site: string): Plugin {
  return {
    name: 'absolute-share-image',
    transformIndexHtml: (html) =>
      site ? html.replaceAll('content="/og-image.png"', `content="${site}/og-image.png"`) : html,
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '') // incluye las variables del sistema
  const vercelHost = env.VERCEL_PROJECT_PRODUCTION_URL
  const site = (env.VITE_SITE_URL || (vercelHost ? `https://${vercelHost}` : '')).replace(/\/$/, '')

  return {
    plugins: [react(), tailwindcss(), absoluteShareImage(site)],
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(site) },
    // Excluye la app de administración (carpeta admin/) del análisis de dependencias.
    optimizeDeps: { entries: ['index.html'] },
  }
})
