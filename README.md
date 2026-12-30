# Paranormal Labs

Tienda online de Paranormal Labs Uruguay con tres departamentos: Paranormal, Ufología y Holístico y espiritual. Aplicación con Next.js 15, TypeScript y Supabase.

## Arquitectura

- Frontend estático exportado por Next.js.
- Publicación automática mediante GitHub Actions y GitHub Pages.
- Supabase para Auth, PostgreSQL, Storage y Edge Functions.
- No requiere Vercel ni otro proveedor de hosting.
- El carrito es único y compartido entre los tres departamentos, con persistencia local en el navegador.
- Monedas independientes por producto: UYU y USD.

## Roles

- `administrator`: acceso total.
- `commercial_management`: puede actualizar únicamente precios y stock; consulta pedidos.
- `seller`: solo consulta pedidos.

Los permisos se verifican en Supabase mediante RLS y funciones de base de datos; la interfaz también oculta las secciones no permitidas.

## Desarrollo local

1. Copiar `.env.example` a `.env.local`.
2. Configurar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Ejecutar `npm install` y `npm run dev`.

La clave publishable/anon es pública por diseño y se utiliza en el navegador. Nunca incluir la clave `service_role` en el frontend ni en el repositorio.

## Publicación en GitHub Pages

El workflow `.github/workflows/deploy.yml` construye el sitio estático y publica el directorio `out` cuando hay cambios en `main`.

Configuración inicial necesaria en GitHub:
1. Abrir **Settings → Pages** del repositorio.
2. En **Build and deployment**, seleccionar **GitHub Actions** como fuente.
3. Revisar la ejecución del workflow **Deploy to GitHub Pages** en la pestaña Actions.

El sitio está preparado para el subdirectorio del repositorio `/Paranormallabs`. La URL pública se confirma cuando GitHub complete el primer despliegue.

## Supabase

Proyecto activo: `jlcltwnzyvrxunpdlvjf`.

- RLS activada en las tablas de la aplicación.
- Checkout público crea órdenes de forma atómica y vuelve a validar precios y stock.
- El trigger `guard_commercial_product_updates` limita las modificaciones del rol comercial a precios y stock.
- Buckets de imágenes limitados a formatos permitidos y 5 MB por archivo.
- Primer administrador protegido por un proceso de alta única y un secreto de Edge Functions.

## Alta inicial del administrador

1. En Supabase, abrir **Edge Functions → Secrets** y crear `BOOTSTRAP_ADMIN_SECRET` con un valor largo y aleatorio.
2. Una vez publicado el sitio, abrir `/configurar-admin/`, completar nombre y correo del administrador y usar ese secreto.
3. Aceptar la invitación recibida por correo e ingresar por `/ingresar/`.
4. Desde el panel, invitar al personal con uno de los otros dos roles.

No compartir el secreto ni guardarlo en GitHub.

## Estado actual y tareas pendientes

- La base de datos está activa, pero todavía no hay productos, categorías, contenido administrable ni perfiles de personal.
- No hay administrador inicial; requiere el secreto anterior y confirmar el correo que recibirá la invitación.
- El despliegue requiere activar GitHub Pages con la fuente GitHub Actions una sola vez.
- Antes de vender, cargar productos reales, imágenes, precios y stock; completar contenido y datos de contacto.
- Probar pedidos, stock, invitaciones y los tres roles con usuarios reales.
- El checkout genera pedidos; no procesa pagos en línea.
- El endpoint público de checkout requiere controles adicionales de abuso antes de abrir ventas a gran escala. Los avisos de funciones SECURITY DEFINER vinculadas a checkout y políticas RLS son intencionales; revisar los asesores de Supabase antes de cambios.

