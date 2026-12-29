# Porra Argos

PWA privada para gestionar una porra de fútbol centrada en el Sevilla FC y el Real Betis.

## Stack

- Next.js 15 + React 19 + TypeScript
- Tailwind CSS
- Persistencia local en `localStorage` (modo demo) y capa multiusuario opcional con Supabase
- Calendario versionado en `src/data/fixtures.json`
- Sincronización opcional con football-data.org mediante GitHub Actions

## Requisitos

- Node.js 22 o superior
- npm

## Puesta en marcha

```bash
npm install
npm run dev
```

La app queda disponible en `http://localhost:3000`.

### Cuenta demo

- Email: `marta@porraargos.app`
- Contraseña: `argos2026`
- La cuenta demo tiene rol de admin técnico (`owner`).

También puedes usar el botón **Probar con cuenta demo** desde la pantalla de acceso.

## Comandos

```bash
npm run typecheck      # Comprobación de TypeScript
npm run lint           # ESLint
npm run build          # Build de producción
npm run dev            # Servidor de desarrollo
npm run smoke          # Smoke test del navegador (requiere dev activo)
npm run sync-fixtures  # Sincroniza el calendario desde football-data.org
```

## Smoke test

El test abre Chrome en modo headless y comprueba los flujos críticos:

- Redirección de usuarios anónimos.
- Login con la cuenta demo.
- Marcador mínimo `0`.
- Rechazo de boletos duplicados.
- Guardado de un boleto único.
- Bloqueo de edición tras enviar.
- Resumen de pronósticos.
- Acceso al panel de administración.
- Guardado del resultado oficial por parte del admin.
- Detección del boleto perfecto y del ganador.
- Clasificación con el ganador de la jornada.
- Resultado oficial y puntos en los pronósticos.

En una terminal:

```bash
npm run dev
```

En otra:

```bash
npm run smoke
```

Si Chrome no está en una ruta estándar:

```powershell
$env:CHROME_PATH="C:\ruta\a\chrome.exe"
npm run smoke
```

También se puede cambiar la URL del servidor:

```powershell
$env:SMOKE_BASE_URL="http://localhost:3000"
npm run smoke
```

> El smoke test usa la cuenta demo y los 13 boletos semilla, así que solo funciona en **modo local**.
> Si tienes `.env.local` con Supabase, deja las dos variables vacías al construir/arrancar para
> ejecutarlo, o cambia el nombre del archivo temporalmente.

## Reglas y puntuación

- Cada jornada se pronostican los marcadores de Sevilla y Betis más un tercer partido en 1X2.
- Puntos: marcador exacto 3, signo acertado 1, tercer partido 1.
- La Bola de Oro duplica los puntos del partido elegido esa jornada.
- Gana la jornada el boleto perfecto: Sevilla exacto + Betis exacto + 1X2 acertado.
- Desempate: más exactos, después más signos y por último el tercer partido.
- Cuota de 2 € por jornada (configurable) en bloques de 10 € que cubren 5 jornadas.
- Si nadie acierta el boleto perfecto, el bote se acumula para la jornada siguiente.

El organizador introduce los resultados desde **Admin → Resultados** y ajusta la cuota y el bloque
de pago desde **Admin → Ajustes de la porra**.

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena lo que necesites.

| Variable | Uso |
|---|---|
| `FOOTBALL_DATA_API_KEY` | Clave de football-data.org para `npm run sync-fixtures` |
| `FOOTBALL_DATA_SEASON` | Temporada opcional, por ejemplo `2026` |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase (capa multiusuario) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_...`), la pública |

La app no necesita ninguna clave para arrancar: sin variables funciona en modo local.

## Modo local y modo Supabase

La app arranca en **modo local** (todo en `localStorage`) mientras `NEXT_PUBLIC_SUPABASE_URL` y
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` estén vacías. En ese modo está disponible la cuenta demo y el
botón **Probar con cuenta demo**.

Al rellenar esas dos variables, la app pasa a **modo Supabase**: el registro y el inicio de sesión se
hacen con email + contraseña contra tu proyecto, y el botón demo desaparece.

### Puesta en marcha de Supabase (P2.1)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En el diálogo **Connect** del dashboard (o en **Settings → API Keys**) copia la URL y la
   **publishable key** (`sb_publishable_...`) a `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
   ```

   Supabase está retirando las antiguas `anon` / `service_role` keys a finales de 2026. Usa siempre
   la publishable en el frontend; la secret (`sb_secret_...`) salta las políticas RLS y nunca debe
   aparecer en el navegador ni en el repositorio. Si tu proyecto aún solo tiene anon key, sigue
   funcionando como respaldo.

3. En el **SQL Editor** ejecuta, en orden, los ficheros de `supabase/migrations/`:
   `0001_auth.sql`, `0002_game.sql`, `0003_money.sql`, `0004_realtime.sql`, `0005_grants.sql` y
   `0006_roles.sql`.
4. Regístrate desde la pantalla de acceso: **el primer usuario se convierte automáticamente en
   admin técnico** (`owner`).
5. En **Admin → Roles y permisos** designa al admin operativo (`admin`) y cambia roles cuando haga
   falta. Solo el admin técnico puede cambiar roles; ambos administradores también juegan.

Si ya había cuentas creadas antes de aplicar `0006_roles.sql`, puedes ascender a tu cuenta con:

```sql
update public.profiles set role = 'owner' where email = 'tu@email.com';
```

## Calendario y resultados reales (P3)

Añade **solo en el servidor** (`.env.local` y Vercel → Settings → Environment Variables):

| Variable | Uso |
|---|---|
| `FOOTBALL_DATA_API_KEY` | Token de [football-data.org](https://www.football-data.org/) (LaLiga, `PD`). Sin prefijo `NEXT_PUBLIC_`: nunca se expone al navegador. |
| `FOOTBALL_DATA_SEASON` | Temporada, p. ej. `2026` (por defecto se calcula según la fecha). |

Con esa clave:

- `GET /api/fixtures` devuelve **todas las jornadas** de LaLiga con marcadores y calcula la jornada
  activa (la primera con algún partido sin terminar). Se cachea 15 minutos en Vercel.
- El cliente en modo Supabase carga ese calendario al entrar y al recuperar el foco: la jornada,
  los partidos del Sevilla/Betis, el cierre automático y el tercer partido se actualizan solos.
- Cuando un administrador entra (o pulsa **Importar resultados de LaLiga** en Admin → Resultados),
  se importan a `results` los marcadores terminados de las jornadas con boletos. Los puntos se
  recalculan al instante y llegan a todos los móviles por Realtime.
- `vercel.json` programa `GET /api/cron/fixtures` una vez al día (límite del plan Hobby de Vercel)
  para mantener la caché caliente; además `/api/fixtures` se revalida cada 15 minutos al recibir
  peticiones.

Para generar una copia local de la temporada completa:

```powershell
$env:FOOTBALL_DATA_API_KEY="tu_clave"
$env:FOOTBALL_DATA_SEASON="2026"
npm run sync-fixtures
```

El resultado se escribe en `src/data/fixtures-live.json` (gitignored), sin tocar el calendario
semilla que usan el modo demo y el smoke test.

## Instalación, recordatorios y diagnóstico (P4)

- **PWA instalable en Android y iPhone**: `manifest.webmanifest` (iconos PNG 192/512 `any` y
  `maskable`, `display: standalone`, accesos directos), `apple-touch-icon.png` (180×180), metas
  `apple-mobile-web-app-capable` / `mobile-web-app-capable`, HTTPS y `public/sw.js` con
  `fetch` y `notificationclick`. En Android, Chrome ofrece «Instalar aplicación»; en iPhone,
  Safari → Compartir → «Añadir a pantalla de inicio».
- **Recordatorios** (`Mi Bote → Recordatorios`): avisos del navegador antes del cierre de
  pronósticos (2 h o 24 h) y cuando se publica una cuota. Se activan con consentimiento del
  usuario y se guardan por cuenta en ese dispositivo. En iOS requieren tener la PWA instalada
  (iOS 16.4+); son avisos locales, no push remoto.
- **Infografía** (`Clasificación → Compartir`): genera un PNG 1080×1350 con podio, tabla y bote;
  usa `navigator.share` si el móvil lo admite y si no descarga la imagen.
- **Monitorización**: `GET /api/health` devuelve el estado y si Supabase y football-data.org están
  configurados (sin exponer secretos), y `Admin → Diagnóstico` muestra el estado del calendario y
  el registro local de errores del navegador con opción de copiar un informe.

## Estructura

```text
src/
  app/                 Rutas de Next.js
  components/          UI por dominio
  data/                Calendario semilla y overrides versionados
  hooks/               Sesión, pagos, cierre y tercer partido
  lib/                 Dominio, almacenamiento y utilidades
supabase/
  migrations/          Esquema SQL y políticas RLS para Supabase
scripts/
  sync-fixtures.mjs    Copia local de la temporada desde football-data.org
  smoke.mjs            Smoke test headless
```

## Estado del proyecto

Esta versión es un MVP local-first con una capa multiusuario opcional en marcha.

- **Autenticación (P2.1):** ya funciona con Supabase (email + contraseña) o en modo local con la
  cuenta demo, según las variables de entorno.
- **Juego (P2.2):** boletos, resultados, partido desempate y cierre de jornada se guardan en Supabase
  cuando está configurado. En modo local siguen en `localStorage`.
- **Dinero (P2.3):** pagos, avisos y configuración también se comparten por Supabase. El roster se
  construye desde los perfiles, así que cualquier jugador registrado aparece para todos.

El motor de resultados, la puntuación, las clasificaciones y el bote se calculan desde los datos
cargados (locales o de Supabase). Los cambios de otros dispositivos llegan por Realtime y se
refrescan al volver a la pestaña. El plan completo de migración está en `ROADMAP.md`.

Los jugadores demo (Juanillo, Curro…) **no** se importan a Supabase: la porra real empieza vacía y
cada jugador se registra con su email. Esos datos solo existen en el modo local de prueba.

## Calendario

`scripts/sync-fixtures.mjs` consulta LaLiga en football-data.org, detecta la primera jornada no terminada y actualiza `src/data/fixtures.json`. El workflow `.github/workflows/sync-fixtures.yml` lo ejecuta cada 6 horas cuando existe el secreto `FOOTBALL_DATA_API_KEY`.

Actualmente el JSON guarda solo la jornada activa. Guardar el histórico completo forma parte de la siguiente fase.
