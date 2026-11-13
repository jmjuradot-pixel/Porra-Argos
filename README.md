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
- La cuenta demo tiene rol de administradora.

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
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key pública de Supabase |

La app no necesita ninguna clave para arrancar: sin variables funciona en modo local.

## Modo local y modo Supabase

La app arranca en **modo local** (todo en `localStorage`) mientras `NEXT_PUBLIC_SUPABASE_URL` y
`NEXT_PUBLIC_SUPABASE_ANON_KEY` estén vacías. En ese modo está disponible la cuenta demo y el botón
**Probar con cuenta demo**.

Al rellenar esas dos variables, la app pasa a **modo Supabase**: el registro y el inicio de sesión se
hacen con email + contraseña contra tu proyecto, y el botón demo desaparece.

### Puesta en marcha de Supabase (P2.1)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **Project Settings → API** copia la URL y la anon key a `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
   ```

3. En el **SQL Editor** ejecuta, en orden, los ficheros de `supabase/migrations/`:
   `0001_auth.sql`, `0002_game.sql` y `0003_money.sql`.
4. Registra tu cuenta desde la pantalla de acceso.
5. Nombra al primer administrador con:

   ```sql
   update public.profiles set role = 'admin' where email = 'tu@email.com';
   ```

En PowerShell:

```powershell
$env:FOOTBALL_DATA_API_KEY="tu_clave"
$env:FOOTBALL_DATA_SEASON="2026"
npm run sync-fixtures
```

## Estructura

```text
src/
  app/                 Rutas de Next.js
  components/          UI por dominio
  data/                Calendario y overrides versionados
  hooks/               Sesión, pagos, cierre y tercer partido
  lib/                 Dominio, almacenamiento y utilidades
supabase/
  migrations/          Esquema SQL y políticas RLS para Supabase
scripts/
  sync-fixtures.mjs    Sincronización con football-data.org
  smoke.mjs            Smoke test headless
```

## Estado del proyecto

Esta versión es un MVP local-first con una capa multiusuario opcional en marcha.

- **Autenticación (P2.1):** ya funciona con Supabase (email + contraseña) o en modo local con la
  cuenta demo, según las variables de entorno.
- **Datos de juego:** los boletos, pagos, avisos, resultados y el estado de la jornada siguen en
  `localStorage`, por lo que cada navegador mantiene su propia copia hasta completar P2.2 y P2.3.

El motor de resultados, la puntuación, las clasificaciones y el bote ya son reales y se calculan desde
los datos locales. El plan completo de migración está en `ROADMAP.md`.

## Calendario

`scripts/sync-fixtures.mjs` consulta LaLiga en football-data.org, detecta la primera jornada no terminada y actualiza `src/data/fixtures.json`. El workflow `.github/workflows/sync-fixtures.yml` lo ejecuta cada 6 horas cuando existe el secreto `FOOTBALL_DATA_API_KEY`.

Actualmente el JSON guarda solo la jornada activa. Guardar el histórico completo forma parte de la siguiente fase.
