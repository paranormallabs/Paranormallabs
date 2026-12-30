# Paranormal Labs

Tienda online con tres departamentos: Paranormal, Ufología y Holístico. Aplicación construida con Next.js, TypeScript y Supabase.

## Requisitos
- Node.js 20.9+
- npm
- Proyecto Supabase configurado

## Configuración
1. Copia `.env.example` a `.env.local`.
2. Completa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` desde Supabase.
3. Ejecuta `npm install` y `npm run dev`.

## Roles
- `administrator`: administración total.
- `commercial_management`: gestión de precios, stock y consulta de pedidos.
- `seller`: consulta de pedidos.

La base de datos activa está en el proyecto Supabase `jlcltwnzyvrxunpdlvjf`. Las migraciones ya se aplicaron allí; revisar y versionar el SQL fuente antes de cualquier despliegue nuevo.

## Estado
Base de datos y políticas iniciales configuradas. La interfaz pública inicial está en desarrollo. No configurar pagos reales ni publicar pedidos sin completar pruebas funcionales y de seguridad.

## Funcionalidades añadidas
- Carrito único compartido entre Paranormal, Ufología y Holístico.
- Persistencia del carrito en el navegador.
- Selección de moneda de compra (UYU o USD).
- Checkout que vuelve a validar precio y stock en la base de datos y crea el pedido en una operación atómica.
- Acceso de personal y panel de consulta de pedidos protegido por autenticación y rol.
- Flujo de compilación automatizado en GitHub Actions.

## Pendiente antes de producción
- Crear de forma segura el primer usuario administrador y probar los tres roles.
- Completar edición de productos, precios, stock, estados de pedidos, contenido del sitio y gestión de usuarios.
- Incorporar controles anti-abuso al endpoint público de checkout (por ejemplo, CAPTCHA y rate limiting).
- Revisar advertencias de Supabase y ejecutar pruebas funcionales/seguridad.
- Configurar variables de entorno en el hosting y desplegar.
