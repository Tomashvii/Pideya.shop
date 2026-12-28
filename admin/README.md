# TEKKObuy.com · Panel de administración

App independiente (React + TypeScript + Vite + Tailwind v4 + Supabase) para gestionar el catálogo de la tienda.

## Puesta en marcha

1. Ejecuta el esquema completo de la base (`esquema-completo.sql`, guardado fuera del repositorio) en Supabase (SQL Editor → Run).
2. Crea tu usuario en **Authentication → Users → Add user** y hazlo admin:
   ```sql
   insert into public.admins(user_id) select id from auth.users where email = 'TU_EMAIL';
   ```
3. `cp .env.example .env.local` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. `npm install && npm run dev`

## Qué incluye

- Login (email/contraseña) restringido a usuarios en la tabla `admins` (RLS en base de datos).
- Productos: nombre, URL, descripción, precio COP, categoría, varias fotos (la primera es portada), videos cortos,
  promoción (% o precio especial, etiqueta, fecha de fin), destacado, stock opcional, activo/descontinuado.
- Búsqueda y filtros por categoría, estado y promoción.
- Categorías con emoji y orden.
- Ajustes: número de WhatsApp que recibe los pedidos y nombre de la tienda.
- Archivos en el bucket público `product-media` (fotos ≤ 8 MB, videos ≤ 50 MB). Al quitar un archivo de un producto se borra del bucket.

## Despliegue

Es una SPA: en Vercel/Netlify apunta el directorio raíz a `admin/`, build `npm run build`, salida `dist`,
y añade una regla de reescritura de todas las rutas a `/index.html`.
