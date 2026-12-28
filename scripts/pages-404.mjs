// GitHub Pages no reescribe rutas y solo usa el 404.html de la raíz del sitio.
// Guarda la ruta pedida y abre la tienda o la demo, que la restaura con public/spa-redirect.js.
import { writeFileSync } from 'node:fs'

const base = `${process.env.BASE}/`
writeFileSync(
  'dist/404.html',
  `<!doctype html>
<html lang="es-CO">
  <head>
    <meta charset="UTF-8" />
    <title>TEKKObuy.com</title>
    <script>
      try { sessionStorage.setItem('spa-redirect', location.pathname + location.search + location.hash) } catch (e) {}
      location.replace(location.pathname.indexOf('${base}demo/') === 0 ? '${base}demo/' : '${base}')
    </script>
  </head>
  <body></body>
</html>
`,
)
