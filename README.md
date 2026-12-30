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

## Primer administrador (alta única)
1. En Supabase, abrí **Edge Functions → Secrets** y agregá `BOOTSTRAP_ADMIN_SECRET` con un valor largo y aleatorio que guardes de forma privada.
2. Abrí la ruta `/configurar-admin` del sitio, ingresá nombre, correo y ese código. Se enviará una invitación por correo.
3. El alta se bloquea automáticamente después del primer perfil. No publiques el código ni lo guardes en el repositorio.
4. Una vez activado el acceso, ingresá por `/ingresar`. Desde el panel podrás invitar Gestión comercial y Vendedores.

El endpoint inicial no usa JWT porque todavía no existe un usuario administrador; exige el secreto de alta y una comprobación transaccional de primer usuario. El RPC interno solo es ejecutable por `service_role`.
