# Roadmap — Porra Argos

Actualizado: 13 de noviembre de 2026

## Estado actual

La app ya tiene el flujo visual y buena parte del MVP:

- Login, registro, sesión demo y tres roles: admin técnico, admin operativo y jugador.
- Pronósticos de Sevilla y Betis, tercer partido 1X2 y boleto único.
- Bloqueo de edición después de enviar.
- Cierre automático 1 hora antes y control manual del admin.
- Cuota no anual, aviso global, confirmación y reversión de pagos.
- Resultados por jornada, puntuación real, clasificaciones, Rey de la Jornada y medallas.
- Bote acumulativo y premios reales calculados desde los pagos.
- Logo y PWA.

Estado de despliegue:

- Boletos, resultados, pagos, avisos, configuración y roles se comparten vía Supabase.
- La autenticación usa Supabase (email + contraseña) si se configuran las variables de entorno; sin
  ellas la app funciona en modo local con la cuenta demo.
- La sincronización entre dispositivos funciona por Realtime y se refuerza al recuperar el foco.
- El calendario completo de LaLiga y la importación de resultados están activos en producción (P3).

---

## P0 — Proteger el trabajo

Objetivo: no perder cambios y poder detectar regresiones antes de seguir.

- [x] Hacer el primer commit del proyecto.
- [x] Crear un README con instalación, comandos, demo y variables de entorno.
- [x] Añadir `.env.example`.
- [x] Convertir el smoke test temporal en un test permanente dentro del repo.
- [x] Revisar `.gitignore` para evitar subir `.next`, dependencias y secretos.

**Criterio de cierre:** cualquiera puede clonar el repo, arrancarlo y ejecutar las comprobaciones básicas.

---

## P1 — Completar el núcleo del juego en local

Objetivo: que una jornada funcione de principio a fin sin clasificaciones ni premios mock.

### 1. Cerrar las reglas

- [x] Confirmar puntuación: exacto 3, signo 1, fallo 0.
- [x] Decidir si el tercer partido puntúa o solo desempata: puntúa 1 punto y decide el boleto perfecto.
- [x] Decidir si la Bola de Oro es por jornada o una vez por temporada: por jornada, duplica un partido.
- [x] Definir desempates de jornada y clasificación general: exactos → signos → tercer partido.
- [x] Definir el modelo económico: cuota por jornada con bote acumulativo al boleto perfecto.

Decisiones tomadas:

- Cuota de 2 € por jornada (configurable) en bloques de 10 € que cubren 5 jornadas.
- Gana siempre el boleto perfecto: Sevilla exacto + Betis exacto + 1X2 acertado.
- Si nadie acierta, el bote se acumula para la jornada siguiente.
- El reparto final 60/30/10 queda descartado; se repone como premio semanal.

### 2. Motor de puntuación

- [x] Crear `src/lib/scoring.ts` con funciones puras y testeables.
- [x] Calcular puntos por partido, Bola de Oro y boleto completo.
- [x] Calcular exactos, signos, fallos y puntos por jornada.
- [x] Resolver empates con criterios estables.
- [x] Cubrir los casos importantes con el smoke test.

### 3. Resultados y panel de admin

- [x] Guardar resultados de Sevilla, Betis y tercer partido por jornada.
- [x] Añadir formulario de admin para introducir y corregir resultados.
- [x] Validar que no se pueda puntuar una jornada sin resultados completos.
- [x] Mostrar el resultado oficial y los puntos obtenidos en cada boleto.

### 4. Clasificaciones reales

- [x] Sustituir `standings`, `roundStandings`, `roundKing` y `medals` por datos calculados.
- [x] Clasificación general acumulada.
- [x] Clasificación de la jornada.
- [x] Movimiento de posiciones y desempates.
- [x] Rey de la Jornada y medallas automáticas.

### 5. Bote y premios reales

- [x] Calcular el bote desde los pagos confirmados.
- [x] Hacer dinámico el importe del header, del hero y de `/mi-bote`.
- [x] Calcular el reparto de premios según las reglas acordadas.
- [x] Sustituir el ledger mock por movimientos reales.

**Criterio de cierre:** el admin introduce una jornada, la app calcula puntos, actualiza clasificaciones, bote y premios sin datos mock. ✅

---

## P2 — Multiusuario real con Supabase

Objetivo: que varias personas usen la app desde móviles distintos y compartan los mismos datos.

La migración se hace por fases, manteniendo siempre el modo local como respaldo mientras
`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` estén vacías.

### P2.1 — Cliente, esquema y autenticación

- [x] Crear proyecto Supabase (cuenta del organizador).
- [x] Instalar `@supabase/supabase-js` y crear `src/lib/supabase.ts`.
- [x] Diseñar el esquema SQL en `supabase/migrations/` (perfiles, configuración, control de jornada,
      boletos, resultados, tercer partido, pagos y avisos).
- [x] Definir políticas RLS y el rol de administrador (`public.is_admin()`).
- [x] Migrar autenticación y sesión con email + contraseña.
- [x] Crear el perfil automáticamente al registrarse (`handle_new_user`).

### P2.2 — Boletos, resultados, tercer partido y cierre

- [x] Migrar boletos, resultados, tercer partido y control de cierre a Supabase.
- [x] Mantener los getters síncronos mediante una caché en memoria hidratada desde Supabase.
- [x] Mantener el bloqueo de duplicados con la firma del boleto (índice único en BD + aviso en la UI).
- [x] Recargar datos al recuperar el foco para ver cambios de otros dispositivos.

Los datos se cargan en `initStore()` y se sincronizan al volver a la pestaña. El tiempo real con
`postgres_changes` queda para P2.4. El modo local sigue funcionando igual para el smoke test.

### P2.3 — Pagos, avisos y configuración

- [x] Migrar pagos, avisos y configuración de la porra a Supabase.
- [x] Construir el roster de jugadores desde `profiles` (ya no depende de los usuarios locales).
- [x] Repuntar los hooks `use-payments` y `use-config` a la caché compartida.

Con esto desaparece el hueco transitorio: el jugador recién registrado aparece en el roster de pagos
de todos los dispositivos.

### P2.4 — Tiempo real, importación y documentación

- [x] Suscripción a `postgres_changes` para todas las tablas del juego.
- [x] Nueva migración `0004_realtime.sql` que añade las tablas a la publicación de Realtime.
- [x] Documentar la puesta en marcha de Supabase y el modelo de publishable keys.
- [x] Decidir no importar los datos demo a Supabase: la porra real empieza vacía.

### P2.5 — Roles y delegación

- [x] Tres roles: `owner` (admin técnico), `admin` (operativo: pagos, avisos, resultados, cierre,
      tercer partido y cuota) y `player`.
- [x] El primer usuario registrado recibe `owner` automáticamente (`0006_roles.sql`).
- [x] Panel **Roles y permisos** visible solo para `owner`, con protección para no quedarse sin
      admin técnico.
- [x] RLS: solo `owner` puede modificar perfiles/roles; `is_admin()` cubre a ambos administradores.

**Cierre de P2:** los boletos, pagos, clasificaciones y roles se comparten entre dispositivos.
Pendiente de verificación con el proyecto Supabase real una vez aplicadas las seis migraciones.

**Criterio de cierre:** dos dispositivos ven el mismo boleto, el mismo estado de pago y la misma clasificación.

---

## P3 — Calendario y automatización

Objetivo: que la jornada y los resultados se actualicen sin trabajo manual.

- [x] Configurar `FOOTBALL_DATA_API_KEY` (secreto de servidor, nunca `NEXT_PUBLIC_`).
- [x] Probar el sync real con LaLiga (`380` partidos de `38` jornadas, temporada 2026).
- [x] Guardar todas las jornadas, no solo la activa (`/api/fixtures` + `lib/football-data.ts`).
- [x] Importar resultados terminados a `results` (automático al entrar un admin o desde el botón
      **Importar resultados de LaLiga**).
- [x] Recalcular puntos cuando llega un resultado (derivado de `results` + Realtime).
- [x] Compartir el override del tercer partido desde Supabase (`third_match_overrides`, P2.2).
- [x] Ejecutar sync del calendario de forma programada (`vercel.json` → `/api/cron/fixtures`, diario
      por el límite del plan Hobby, más revalidación ISR de 15 min).

**Criterio de cierre:** la próxima jornada aparece sola y los resultados se incorporan sin editar ficheros.

Nota: la importación automática sin intervención de un admin requeriría una clave secreta de
Supabase en el servidor; se ha preferido mantener la política de solo publishable key y usar la
sesión del administrador (RLS) + Realtime.

---

## P4 — Operación y acabado

- [x] Desplegar en Vercel (`https://porra-argos.vercel.app`, `main` → producción automática).
- [x] Configurar variables de entorno y secretos en Vercel (publishable key de Supabase y
      `FOOTBALL_DATA_API_KEY` solo en servidor). Dominio propio: opcional, pendiente de decidir.
- [x] Notificaciones y recordatorios de pronóstico/pago (locales, con consentimiento y PWA).
- [x] Generar una infografía para compartir (PNG 1080×1350 desde Clasificación).
- [x] Revisión final de accesibilidad (zoom, foco, motion), móvil y PWA instalable en Android e
      iPhone (manifest validado, SW activo, `beforeinstallprompt`, iconos PNG y metas iOS).
- [x] Monitorización de errores (`/api/health` + panel **Diagnóstico** para administradores).

---

## Orden inmediato recomendado

1. ~~P0: commit, README y test permanente.~~ ✅
2. ~~P1: motor de puntuación, panel de resultados, clasificación y bote reales.~~ ✅
3. P2: migración a Supabase (en curso, P2.1 completada).

## Decisiones resueltas en P1

1. El tercer partido da 1 punto y decide el boleto perfecto.
2. La Bola de Oro se elige cada jornada y duplica los puntos de un partido.
3. Desempate: más exactos, después más signos y por último el tercer partido.
4. Premio semanal con bote acumulativo al boleto perfecto; sin reparto 60/30/10.
