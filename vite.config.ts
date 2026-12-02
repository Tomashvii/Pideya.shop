import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Excluye la app de administración (carpeta admin/) del análisis de dependencias.
  optimizeDeps: { entries: ['index.html'] },
})
