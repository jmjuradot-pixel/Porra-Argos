# Porra Argos

PWA privada para gestionar una porra de fútbol centrada en el Sevilla FC y el Real Betis.

## Stack

- Next.js 15 + React 19 + TypeScript
- Tailwind CSS
- Persistencia actual en `localStorage`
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

Copia `.env.example` a `.env.local` si vas a usar la sincronización de calendario.

| Variable | Uso |
|---|---|
| `FOOTBALL_DATA_API_KEY` | Clave de football-data.org para `npm run sync-fixtures` |
| `FOOTBALL_DATA_SEASON` | Temporada opcional, por ejemplo `2026` |

La app no necesita la clave para arrancar: solo el script de sincronización.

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
scripts/
  sync-fixtures.mjs    Sincronización con football-data.org
  smoke.mjs            Smoke test headless
```

## Estado del proyecto

Esta versión es un MVP local-first. Los usuarios, boletos, pagos, avisos, resultados y el estado de la jornada viven en `localStorage`, por lo que cada navegador mantiene su propia copia.

El motor de resultados, la puntuación, las clasificaciones y el bote ya son reales y se calculan desde los datos locales. La migración a Supabase/PostgreSQL está planificada en `ROADMAP.md`.

## Calendario

`scripts/sync-fixtures.mjs` consulta LaLiga en football-data.org, detecta la primera jornada no terminada y actualiza `src/data/fixtures.json`. El workflow `.github/workflows/sync-fixtures.yml` lo ejecuta cada 6 horas cuando existe el secreto `FOOTBALL_DATA_API_KEY`.

Actualmente el JSON guarda solo la jornada activa. Guardar el histórico completo forma parte de la siguiente fase.
