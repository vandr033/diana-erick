# Diana & Erick · RSVP

Invitación web de una sola boda para Diana y Erick, del 9 al 11 de abril de 2027. El sitio público está en español y permite confirmar asistencia para cada día. El panel privado permite administrar respuestas, contenido, eventos, disponibilidad del RSVP y exportaciones de Excel.

## Stack

- Next.js 16 con App Router y TypeScript estricto.
- Tailwind CSS 4 para el runtime de estilos base y CSS de diseño editorial.
- Drizzle ORM con `@libsql/client`.
- SQLite/libSQL local durante el desarrollo y Turso/libSQL en producción.
- Zod, `bcryptjs`, `jose` y `xlsx`.

## Requisitos

- Node.js compatible con Next.js 16.
- npm.
- Una base Turso/libSQL para producción.

## Instalación local

```bash
npm install
cp .env.example .env.local
```

Edita `.env.local`. Los valores de ejemplo no son credenciales de producción:

```bash
TURSO_DATABASE_URL="file:local.db"
TURSO_AUTH_TOKEN=""
AUTH_SECRET="reemplaza-con-al-menos-32-caracteres-aleatorios"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="reemplaza-esta-contrasena"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

La URL `file:local.db` solo debe utilizarse durante el desarrollo. En Vercel se debe utilizar una URL `libsql://...` de Turso y su token.

## Base de datos

Generar una migración después de cambios de esquema:

```bash
npm run db:generate
```

Aplicar migraciones:

```bash
npm run db:migrate
```

Para una instalación local rápida también se puede usar:

```bash
npm run db:push
```

Crear o actualizar la configuración inicial, los tres eventos y el único administrador:

```bash
npm run db:seed
```

El seed usa `ADMIN_PASSWORD_HASH` si existe; de lo contrario hashea `ADMIN_PASSWORD`. Nunca imprime la contraseña. El seed es idempotente y actualiza el administrador por correo.

## Desarrollo y producción

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run start
```

Para producción, configura deliberadamente estas variables en Vercel:

- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `AUTH_SECRET` de al menos 32 caracteres
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` o `ADMIN_PASSWORD_HASH`
- `NEXT_PUBLIC_SITE_URL`

Después de crear la base Turso, ejecuta migraciones y seed contra esa base desde un entorno con acceso a Turso:

```bash
TURSO_DATABASE_URL="libsql://..." TURSO_AUTH_TOKEN="..." npm run db:migrate
TURSO_DATABASE_URL="libsql://..." TURSO_AUTH_TOKEN="..." npm run db:seed
```

No se ejecutan migraciones ni seed automáticamente en cada request de Vercel. Despliega el proyecto después de completar esas operaciones.

## Rutas principales

- `/` — invitación pública para personas invitadas a los tres eventos.
- `/sabado` — invitación para personas invitadas únicamente al sábado; solo muestra el evento y RSVP del sábado.
- `/admin/login` — acceso del administrador.
- `/admin` — resumen y respuestas recientes.
- `/admin/responses` — búsqueda, filtros, paginación y exportación.
- `/admin/responses/new` — agregar respuesta manual.
- `/admin/responses/[id]` — ver, editar o eliminar una respuesta.
- `/admin/whatsapp` — importar invitados, abrir mensajes manuales de WhatsApp y copiar enlaces.
- `/admin/invitaciones` — gestionar invitados y enlaces de la invitación final.
- `/admin/content` — editar textos públicos, subir los tres QR del Registry y configurar el enlace de contacto para vestimenta.
- `/admin/events` — editar los tres eventos.
- `/admin/settings` — SEO y apertura/cierre de confirmaciones.
- `/api/admin/responses/export` — exportación protegida `.xlsx`.

## Invitación final

- `/boda` abre la invitación del fin de semana. `/boda/sabado` muestra la celebración del sábado.
- En **Contenido → Invitación final**, agrega los detalles que verán los invitados de ambas variantes. El campo vacío oculta la sección.
- En **Respuestas → Save the Date**, elige **Invitar a la boda** para crear un enlace con el nombre y el teléfono vinculado, si existe. Revisa qué eventos quieres incluir. También puedes agregar a alguien desde **Invitación final → Invitar persona**.
- En **Invitación final → Importar desde el Save the Date**, abre la vista previa para importar contactos y respuestas en grupo. Puedes editar nombres, acompañantes, teléfonos y eventos antes de confirmar. Los registros que ya tienen invitación aparecen en la vista previa y se omiten. Asigna los eventos a las respuestas que no tengan una invitación de origen identificada.
- Define cuántos acompañantes tiene cada invitación personal al crearla o editarla. Los nombres son opcionales. Para invitaciones de solo sábado se confirma por persona. Para el fin de semana se confirma por día para todo el grupo.
- Los enlaces personales en `/boda/<token>` incluyen solo los eventos asignados. En **Invitación final** puedes copiar el enlace, abrir el mensaje en WhatsApp y marcarlo como enviado después de enviarlo.
- Usa **Respuestas → Invitación final** para revisar o exportar las nuevas confirmaciones. El resumen del panel sigue mostrando las respuestas al Save the Date.

Aplica las migraciones pendientes con `npm run db:migrate` antes de desplegar esta versión.

## Invitaciones por WhatsApp

En `/admin/whatsapp`, importa la primera hoja de un archivo `.xlsx`, `.xls` o `.csv`. Se valida antes de agregar personas. Las columnas requeridas son:

- `name`
- `prefix` — código de país, por ejemplo `+591`.
- `phone_number` — teléfono nacional sin el prefijo.
- `solo_invitado_sabado` — `true`/`false`, `sí`/`no`, `1`/`0` o `x`.

`custom_message` es opcional. Puede usar `{name}` y `{link}`; si está vacío se usa el mensaje predeterminado. Los teléfonos repetidos dentro del archivo impiden la importación; las personas que ya existen en la base se omiten para evitar reenvíos accidentales.

El botón **Descargar plantilla** entrega un Excel con la hoja lista para importar y una hoja de instrucciones. También puedes usar **Invitar persona** para crear un enlace personal sin archivo: el nombre es obligatorio y el prefijo y teléfono son opcionales. Si agregas teléfono, ambos campos son necesarios para abrir WhatsApp Web.

Cada fila recibe una URL opaca y única bajo `/invitacion/...`. Estas copias personales rellenan el nombre al confirmar y muestran el nombre en el sobre. El panel registra la primera apertura. También puedes copiar enlaces públicos de fin de semana o sábado, un enlace directo de cada persona, y enlaces personales de cada variante.

### WhatsApp manual

No se conecta ninguna API de WhatsApp ni se ejecuta un worker. En cada fila importada, el botón **Enviar por WhatsApp** abre `wa.me` con el teléfono, el nombre, el enlace y el mensaje ya preparados. Solo debes revisar y presionar enviar en WhatsApp Web.

El texto predeterminado se edita en **Contenido → Mensaje de invitación** y admite `{name}` y `{link}`. Un `custom_message` en el Excel reemplaza el texto predeterminado para esa persona.


## Imágenes

Las imágenes activas están en `public/images/`. Los originales y variantes que no usa la aplicación están archivados en `public/images/unused/` para mantenerlos disponibles sin mezclarlos con los assets de producción.

No existe carga de imágenes desde el panel.

## Exportación y modelo de respuestas

El Excel incluye las hojas `RESPUESTAS` y `RESUMEN`, valores `Sí`/`No`/`Tal vez`, origen, fechas en español y respeta los filtros actuales cuando se exportan respuestas filtradas.

Una fila de la base representa un envío del campo de nombre. El sistema no intenta interpretar ni separar acompañantes escritos como “Nombre + acompañante”. Se permiten nombres duplicados y envíos duplicados. No se colecta información de contacto, correo, teléfono, cantidad de invitados o estado indeciso.

Las respuestas enviadas desde `/sabado` se guardan automáticamente con `attendsSaturday` según la selección del invitado y `attendsFriday = "no"` y `attendsSunday = "no"`. La regla también se aplica en el endpoint del servidor, no solo en la interfaz.

## Limitaciones intencionales

- No hay edición pública de una respuesta.
- No hay correos, SMS, APIs de WhatsApp ni recordatorios automáticos.
- No hay registro público, roles, múltiples administradores ni recuperación de contraseña.
- No hay carga de imágenes ni editor HTML.
- La fecha límite es informativa; el administrador controla manualmente si el RSVP está abierto.

## Checklist de despliegue

1. Crear la base de datos Turso.
2. Configurar las variables de entorno de producción en Vercel.
3. Ejecutar `db:migrate` contra Turso.
4. Ejecutar `db:seed` contra Turso.
5. Ejecutar `npm run lint`, `npm run typecheck` y `npm run build`.
6. Reemplazar los placeholders en `public/images/` si ya están disponibles.
7. Ingresar a `/admin/login` y comprobar el formulario, el cierre de RSVP y la exportación.
