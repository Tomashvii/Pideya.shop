# TEKKObuy.com 🪐

Tienda online con temática de galaxia. Sin pasarela de pago: el cliente arma su carrito y el pedido se envía por **WhatsApp** con productos, cantidades, precios y total en COP.

Stack: React + TypeScript + Vite + Tailwind CSS v4 + Supabase.

## Funciones de la tienda

- Inicio con promociones, destacados y recién llegados.
- Categorías, buscador (ignora tildes y mayúsculas), filtro "solo promociones" y orden por precio o nombre.
- Página de producto con galería de fotos y videos cortos, precio con descuento, etiqueta de promo, fecha de fin de promo y stock bajo.
- Carrito persistente (se guarda en el navegador) con datos del cliente: nombre, ciudad, dirección y notas.
- Botón "Pedir por WhatsApp" que abre `wa.me` con el mensaje prellenado.
- Los precios del carrito se recalculan con el catálogo actual y se excluyen productos descontinuados o agotados.
- **Catálogo real por defecto**: `npm run dev` y `npm run build` leen los productos de Supabase (lo que se carga en el admin).
- **Versión demo para mostrar al cliente**: `npm run dev:demo` (o `npm run build:demo`, que genera `dist-demo/`) muestra los productos de ejemplo de `src/lib/demoData.ts`.

El panel de administración vive en `admin/` (app aparte) y los cambios recientes de la base en `supabase/migrations/`. El esquema base se guarda fuera del repositorio.

## Desarrollo

```bash
npm install
cp .env.example .env   # completa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
npm run dev
```

`npm run build` genera `dist/` listo para Vercel, Netlify o cualquier hosting estático (incluye `vercel.json` y `public/_redirects` para las rutas del SPA).

## Publicar en Vercel

Son dos proyectos de Vercel sobre este mismo repositorio. No hace falta configurar variables: ambos usan el Supabase actual por defecto.

| Proyecto | Root Directory | Dominio |
| --- | --- | --- |
| Tienda | `./` | `tekkobuy.com` |
| Panel admin | `admin` | `admin.tekkobuy.com` |

Al pasar al Supabase del cliente, define `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en los dos proyectos y los secretos `SUPABASE_URL` y `SUPABASE_ANON_KEY` en GitHub (los usa el cron que evita la pausa).

## Diseño, fondo animado y SEO

- Dirección de arte "espacio profundo": fondo azul marino, acento azul eléctrico, verde WhatsApp solo para pedir. Tipografías Bricolage Grotesque, Onest y DM Mono.
- La portada muestra una galaxia animada en canvas (se pausa fuera de pantalla y respeta "reducir movimiento"). Desde **Admin → Ajustes → Fondo de la portada** puedes subir un video corto que la reemplaza (se guarda en `settings.hero_video`; también sirve `VITE_HERO_VIDEO_URL`).
- SEO: título, descripción, canonical y Open Graph por página, datos estructurados (`WebSite`, `Product`, `BreadcrumbList`) e imagen para compartir en `public/og-image.png`.
- `npm run build` genera `dist/sitemap.xml` y `dist/robots.txt` con todas las categorías y productos, y pone el dominio completo en la imagen que se ve al compartir por WhatsApp. En Vercel el dominio se detecta solo; en otro hosting define `VITE_SITE_URL` (p.ej. `https://tekkobuy.com`).

## Datos que lee la tienda (Supabase)

| Origen | Uso |
| --- | --- |
| `categories` | Lista de categorías (`name`, `slug`, `icon` emoji, `sort_order`). |
| `products_public` (vista) | Productos activos con `promo_active` y `final_price` calculados. Columnas: `images text[]`, `videos text[]`, `price`, `promo_price`, `promo_label`, `promo_ends_at`, `featured`, `stock`. |
| `settings` | `whatsapp_number` (formato 57XXXXXXXXXX, sin +) y `store_name`. |

Si `settings.whatsapp_number` está vacío, se usa `VITE_WHATSAPP_NUMBER` (por defecto el de TEKKO, `573203928752`).

## Rutas

- `/` inicio
- `/catalogo?q=texto&promo=1&orden=precio-asc` catálogo y búsqueda
- `/categoria/:slug` productos de una categoría
- `/producto/:slug` detalle de producto

## Vista previa en GitHub Pages

Cada cambio en `main` se publica solo con `.github/workflows/pages.yml` (Settings → Pages → Source: **GitHub Actions**):

- Tienda real: https://tomashvii.github.io/Pideya.shop/
- Demo con productos de ejemplo: https://tomashvii.github.io/Pideya.shop/demo/
