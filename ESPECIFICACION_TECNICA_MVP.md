# Especificación Técnica y Funcional — MVP "Porra Argos"

**Versión:** 1.0  
**Fecha:** Octubre 2026  
**Rol:** Lead Product Manager / Arquitecto Full-Stack  
**Alcance:** MVP para una porra privada de amigos centrada en Sevilla FC y Real Betis, ampliable a LaLiga.

---

## 1. Resumen Ejecutivo del MVP y Diagrama de Flujo del Usuario

### 1.1 Problema

La porra se gestiona hoy con Excel, Bizum manual, cálculo de puntos a mano y difusión por WhatsApp. El organizador dedica tiempo cada jornada a:

- Recoger y conciliar cuotas.
- Comprobar quién ha pagado y quién no.
- Registrar pronósticos y marcadores.
- Calcular puntos, desempates y clasificación.
- Crear tablas visuales y publicarlas.

El coste real no es solo el tiempo: los errores de cálculo, los pronósticos fuera de plazo y la incertidumbre sobre el bote generan fricción social y riesgo de abandono.

### 1.2 Propuesta de valor

Una **PWA mobile-first** que automatiza el ciclo completo de la porra:

1. **El jugador** entra con un enlace, pronostica en menos de 60 segundos y ve su posición.
2. **El sistema** carga calendario y resultados desde una API deportiva, bloquea pronósticos 15 minutos antes del inicio, calcula puntos y clasificación de forma idempotente y genera una infografía lista para WhatsApp.
3. **El organizador** conserva únicamente la tarea no delegable legalmente: recibir el dinero en su cuenta personal y confirmar cada pago con **un clic**. La app le da el control visual de saldos, el concepto y el enlace de cobro.

**Principio rector:** automatizar todo lo automatizable; reducir a un clic lo que dependa de dinero o de una decisión humana.

### 1.3 Alcance del MVP

| Dentro del MVP | Fuera del MVP |
|---|---|
| Una o varias porras privadas con enlace de invitación | Pasarela de pago o custodia de fondos |
| Competición LaLiga, filtrada por Sevilla FC y Real Betis | Todas las competiciones europeas |
| Pronósticos de marcador exacto con cierre automático | Apuestas con cuotas u odds |
| Puntuación configurable 1X2 / exacto | Motor de apuestas deportivas regulado |
| Bola de Oro x2 una vez por temporada | Mercados en vivo |
| Clasificación general y por jornada | Chat interno |
| Control de cuotas, saldos y bote | Conciliación bancaria automática PSD2 |
| Infografía PNG para compartir | Publicación automática en WhatsApp |
| Recordatorios Telegram + Push PWA | Campañas masivas por WhatsApp |
| Panel de administración y auditoría | App nativa iOS/Android |

**Elementos de gamificación suave incluidos:** Rey de la Jornada, medallas simbólicas, rachas, movimiento de posiciones y aviso de remontada posible.

### 1.4 Usuarios y roles

| Rol | Descripción | Permisos |
|---|---|---|
| **Jugador** | Amigo participante | Ver jornada, pronosticar, ver clasificación, consultar su estado de pago |
| **Admin de porra** | Organizador | Configurar reglas, invitar, sincronizar, confirmar pagos, recalcular, publicar infografía |
| **Superadmin** | Soporte técnico | Acceso global, diagnóstico, gestión de competiciones y proveedores |

### 1.5 Flujo de usuario (journey)

```mermaid
flowchart TD
    A[Admin crea la porra y configura reglas y cuota] --> B[Comparte enlace de invitación en WhatsApp]
    B --> C[Jugador abre la PWA y se autentica con magic link]
    C --> D[Se une a la porra y ve el estado de pago]
    D --> E[Consulta la jornada: partidos de Sevilla y Betis]
    E --> F[Introduce marcadores con steppers y guarda]
    F --> G{¿Quedan más de 15 min?}
    G -- Sí --> E
    G -- No --> H[Cierre server-side: pronóstico bloqueado]
    D --> I[Recibe concepto y enlace de cobro por Bizum]
    I --> J[Paga manualmente a la cuenta del organizador]
    J --> K[Admin confirma el pago en 1 clic]
    H --> L[Worker sincroniza resultados desde API deportiva]
    L --> M[Calcula puntos, desempates y clasificación]
    M --> N[Genera infografía y resumen de jornada]
    N --> O[Se comparte en WhatsApp / Telegram / Push]
    M --> P[Jugador consulta posición, Rey de la Jornada y medallas]
```

### 1.6 Flujo operativo semanal

1. **Lunes:** la API sincroniza los partidos de la próxima jornada; se programan recordatorios.
2. **Martes-jueves:** los jugadores pronostican; recordatorios automáticos a quienes falten.
3. **Viernes/sábado:** cierre por partido a T-15 min; se notifica el cierre.
4. **Durante el fin de semana:** polling de resultados en vivo; al finalizar cada partido se recalculan puntos.
5. **Domingo/lunes:** al cerrar la jornada se genera la infografía, el Rey de la Jornada y el resumen.
6. **Paralelo:** el admin revisa el dashboard de pagos y confirma Bizums.

### 1.7 Métricas de éxito del MVP

| KPI | Objetivo |
|---|---|
| Pronósticos enviados antes del cierre | ≥ 85 % de los partidos elegibles |
| Tiempo medio de pronóstico por jornada | < 60 segundos |
| Tiempo semanal del organizador | < 15 minutos |
| Conciliación de pagos | < 5 minutos por jornada |
| Exactitud del cálculo | 0 incidencias no corregidas |
| Disponibilidad en ventana de partido | ≥ 99,5 % |
| Retención de jugadores | ≥ 80 % tras 3 jornadas |

### 1.8 Posicionamiento legal (resumen)

La plataforma **no custodia fondos, no media en pagos, no ofrece cuotas y no obtiene margen de la actividad**. El organizador recibe el dinero en su cuenta personal y la app actúa como **herramienta de registro y organización**. Esta decisión reduce el riesgo regulatorio y evita integrar una pasarela de pago en el MVP.

> **Aviso:** esta especificación no constituye asesoramiento jurídico. Antes del lanzamiento debe revisarse con un abogado especializado en Derecho del deporte, protección de datos y normativa de juegos. En España, la Ley 13/2011 y la normativa SEPBLAC pueden aplicar si la actividad deja de ser una porra privada sin ánimo de lucro y pasa a tener escala, comisiones o captación pública. Diseñar el producto como software privado de organización, sin rake, es una mitigación, no una exención automática.

---

## 2. Arquitectura de Software y Stack Tecnológico Recomendado

### 2.1 Principios de arquitectura

1. **Mobile-first real:** el 95 % del uso será desde móvil, dentro de WhatsApp. Cada flujo debe resolverse con una mano y pocos toques.
2. **Servidor como autoridad:** los cierres, puntos y permisos se validan en backend y base de datos; nunca solo en cliente.
3. **Idempotencia:** sincronizar, liquidar un partido, recalcular o confirmar un pago dos veces no puede duplicar puntos ni dinero.
4. **Bajo acoplamiento al proveedor deportivo:** una interfaz de adaptador permite cambiar API-Football por Football-Data.org sin tocar el dominio.
5. **Datos normalizados y extensibles:** añadir otra liga o equipo no requiere reestructurar tablas.
6. **Simplicidad operativa:** servicios gestionados, un solo repositorio, despliegue continuo y observabilidad desde el día uno.
7. **Privacidad por diseño:** minimizar PII, no almacenar datos bancarios, separar identidad de datos de juego.

### 2.2 Arquitectura lógica

```mermaid
flowchart TB
    subgraph Cliente
        PWA[PWA Next.js Mobile-First]
        SW[Service Worker / Push]
    end

    subgraph Borde
        CDN[Vercel Edge / CDN]
        AUTH[Supabase Auth]
    end

    subgraph Backend
        API[API REST Fastify + Zod]
        WORKER[Worker BullMQ]
        CRON[Scheduler]
        SCORE[Motor de Puntuación]
        IMG[Generador de Infografías]
    end

    subgraph Datos
        PG[(PostgreSQL Supabase)]
        REDIS[(Redis Upstash)]
        R2[(Cloudflare R2)]
    end

    subgraph Externos
        FOOT[API-Football / Football-Data.org]
        TG[Telegram Bot API]
        WA[WhatsApp Share / Cloud API fase 2]
        MAIL[Resend]
        PUSH[Web Push VAPID]
    end

    PWA --> CDN --> API
    PWA --> AUTH
    API --> PG
    API --> REDIS
    API --> R2
    API --> AUTH
    WORKER --> PG
    WORKER --> REDIS
    WORKER --> FOOT
    WORKER --> TG
    WORKER --> PUSH
    WORKER --> WA
    WORKER --> IMG --> R2
    CRON --> WORKER
    API --> MAIL
```

### 2.3 Stack recomendado

| Capa | Tecnología | Justificación |
|---|---|---|
| **Frontend** | Next.js 15 (App Router) + React 19 + TypeScript | SSR/SSG para carga rápida, rutas API, ecosistema maduro y despliegue sencillo en Vercel |
| **UI** | Tailwind CSS v4 + shadcn/ui + Radix | Mobile-first, accesible, componentes propios sin lock-in |
| **Estado/Data** | TanStack Query + Zustand (borrador local) | Caché optimista, reintentos y borradores offline |
| **Formularios** | React Hook Form + Zod | Validación compartida cliente/servidor |
| **PWA** | Serwist + Web Push (VAPID) | Instalación, caché offline y notificaciones push |
| **Backend** | Fastify + TypeScript + Zod + OpenAPI | Bajo overhead, tipado, ideal para serverless/containers |
| **ORM/Migraciones** | Drizzle ORM + drizzle-kit | SQL-first, migraciones versionadas, encaja con el DDL propuesto |
| **Base de datos** | PostgreSQL 16 (Supabase) | Relacional, transaccional, extensiones, RLS opcional, backups gestionados |
| **Colas/Jobs** | Redis (Upstash) + BullMQ | Reintentos, delays, idempotencia y workers separados |
| **Autenticación** | Supabase Auth (magic link + Google) | Sin contraseñas, ideal para grupos pequeños, reduce fricción |
| **Almacenamiento** | Cloudflare R2 | Infografías y exportaciones con coste muy bajo |
| **Infografías** | Satori + `@resvg/resvg-js` | Generación determinista de SVG → PNG sin navegador headless |
| **Notificaciones** | Telegram Bot API + Web Push; WhatsApp Cloud API fase 2 | Telegram es inmediato y sin aprobación de plantillas; WhatsApp se usa para compartir |
| **Email** | Resend | Magic links y avisos transaccionales |
| **Observabilidad** | Sentry + Axiom + UptimeRobot | Errores, logs estructurados y alertas |
| **CI/CD** | GitHub Actions + Vercel + Fly.io/Railway | Previews, tests y despliegue reproducible |
| **Analítica** | PostHog Cloud (opt-in, sin PII) | Embudo de pronósticos y adopción |

**Alternativa low-cost/self-hosted:** Next.js + Fastify + PostgreSQL + Redis en un único VPS con Docker Compose y Caddy. Válida para el MVP, pero exige al equipo encargarse de backups, TLS y monitorización.

### 2.4 Organización del repositorio

```text
porra-argos/
├─ apps/
│  ├─ web/                 # Next.js PWA
│  ├─ api/                 # Fastify REST + OpenAPI
│  └─ worker/              # BullMQ: sync, scoring, notificaciones, imágenes
├─ packages/
│  ├─ db/                  # Drizzle schema, migraciones, seeds
│  ├─ domain/              # Entidades, reglas de puntuación, casos de uso
│  ├─ shared/              # Zod schemas, tipos, utilidades de fecha
│  └─ ui/                  # Componentes compartidos
├─ infra/
│  ├─ docker/
│  └─ migrations/
├─ docs/
└─ package.json            # pnpm workspace + Turborepo
```

### 2.5 Integración con API deportiva

#### 2.5.1 Proveedores candidatos

| Proveedor | Ventajas | Limitaciones |
|---|---|---|
| **API-Football** | Cobertura amplia, live, escudos, endpoints sencillos | Plan gratuito limitado; revisar cuota y términos de uso comercial |
| **Football-Data.org** | Tier gratuito útil, LaLiga incluida, API estable | Menos detalle live; límites de peticiones |

**Decisión MVP:** implementar una interfaz `FootballProvider` con dos adaptadores. Arrancar con **Football-Data.org** para calendario y resultados finales (coste cero) y evaluar API-Football si se necesita live con mayor frecuencia. El dominio no debe depender de ninguno.

```ts
interface FootballProvider {
  getCompetition(providerCompetitionId: string): Promise<ProviderCompetition>;
  getSeasonFixtures(providerCompetitionId: string, season: number): Promise<ProviderFixture[]>;
  getLiveFixtures(providerCompetitionId: string): Promise<ProviderFixture[]>;
  getFixture(providerFixtureId: string): Promise<ProviderFixture>;
}
```

#### 2.5.2 Estrategia de sincronización

| Job | Frecuencia | Acción |
|---|---|---|
| `sync:fixtures` | Cada 6 h y al arrancar | Calendario de la temporada, jornadas, equipos, escudos y horarios |
| `sync:next-round` | Cada 15 min en ventana de 7 días | Confirmar horarios y cambios de última hora |
| `sync:live` | Cada 60 s desde T-5 min hasta T+150 min | Marcadores y estados en vivo |
| `sync:post-match` | 1 vez a T+150 min y reintentos | Resultado final, corrección de errores del proveedor |
| `reconcile:results` | Diario 04:00 | Comparar resultados locales con proveedor y alertar |
| `reconcile:standings` | Diario 04:15 | Recalcular por si hubo una corrección |

**Reglas de sincronización:**

- Guardar siempre en UTC; renderizar en `Europe/Madrid`.
- Upsert por `(provider, provider_fixture_id)`.
- No sobrescribir un partido `finished` con un estado anterior salvo corrección explícita del proveedor y registro en auditoría.
- Si cambia `kickoff_at`, recalcular ventanas de cierre y notificar a los jugadores afectados.
- Si un partido se pospone, mantener pronósticos y reabrir la ventana hasta el nuevo cierre; si se cancela, anular puntuación y devolver la Bola de Oro.
- Tolerancia a fallos: backoff exponencial, circuit breaker y alerta si no hay sincronización correcta en 30 minutos durante ventana de partido.

#### 2.5.3 Mapeo de entidades externas

- `team_provider_refs` relaciona cada equipo local con su ID externo por proveedor.
- `matches.provider_fixture_id` relaciona el partido.
- `competitions.provider_competition_id` y `seasons.provider_season` completan el mapeo.
- Un job de "descubrimiento" crea equipos y escudos desconocidos; nunca duplica por nombre.

### 2.6 Seguridad y autorización

- **Autenticación:** Supabase Auth; JWT verificado en API. Magic link para evitar contraseñas.
- **Autorización:** middleware que resuelve `pool_members.role`. Ningún endpoint de admin se fía del cliente.
- **RLS (opcional):** si se accede a Supabase directamente desde el cliente; con API propia, la autorización se centraliza en backend. Recomendado activar RLS como defensa en profundidad.
- **Validación:** Zod en todos los bordes; parámetros SQL siempre parametrizados vía Drizzle.
- **Rate limiting:** Redis por IP y usuario en endpoints de pronóstico, invitación y confirmación de pago.
- **CSRF/CSP:** cookies `HttpOnly`, `SameSite=Lax`, CSP estricta, HSTS.
- **Secretos:** gestor del proveedor; nunca en el repositorio. Rotación documentada.
- **PII:** solo email, nombre visible y teléfono opcional. No se almacenan IBAN, tarjetas ni credenciales bancarias.
- **Auditoría:** toda acción sensible (confirmar pago, cambiar reglas, recalcular, expulsar miembro) queda en `audit_log`.
- **Enlaces:** tokens UUID aleatorios; códigos de invitación rotables; expiración de enlaces de cobro.

### 2.7 Rendimiento y costes estimados

- 50-100 usuarios y 2-4 partidos por jornada: carga trivial para PostgreSQL y una sola instancia de worker.
- Objetivo p95 < 500 ms en lecturas de jornada y clasificación (con caché de 30 s).
- Coste mensual estimado del MVP: **0-50 €** usando tiers gratuitos (Vercel Hobby, Supabase Free/Pro, Upstash Free, R2, Telegram). El primer coste real aparecerá con el plan de API deportiva y el dominio.

---

## 3. Esquema DDL de Base de Datos SQL

> **Motor:** PostgreSQL 16.  
> **Convenciones:** nombres en `snake_case`, claves UUID, timestamps `TIMESTAMPTZ` en UTC, borrado lógico solo en usuarios.  
> **Supabase:** en producción, `users.id` puede referenciar `auth.users(id)`; se mantiene `gen_random_uuid()` para portabilidad.

```sql
BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

-- =========================================================
-- TIPOS
-- =========================================================
CREATE TYPE app_role AS ENUM ('user', 'admin', 'support');
CREATE TYPE season_status AS ENUM ('upcoming', 'active', 'finished', 'archived');
CREATE TYPE match_status AS ENUM ('scheduled', 'live', 'finished', 'postponed', 'cancelled', 'abandoned');
CREATE TYPE pool_status AS ENUM ('draft', 'active', 'finished', 'archived');
CREATE TYPE pool_scope AS ENUM ('tracked_teams', 'full_competition');
CREATE TYPE member_role AS ENUM ('owner', 'admin', 'player');
CREATE TYPE member_status AS ENUM ('invited', 'active', 'suspended', 'left');
CREATE TYPE payment_request_status AS ENUM ('pending', 'paid', 'waived', 'cancelled');
CREATE TYPE transaction_type AS ENUM ('entry_fee', 'adjustment', 'payout', 'refund');
CREATE TYPE transaction_direction AS ENUM ('credit', 'debit');
CREATE TYPE transaction_status AS ENUM ('pending', 'confirmed', 'rejected', 'cancelled');
CREATE TYPE payment_method AS ENUM ('bizum', 'cash', 'bank_transfer', 'other');
CREATE TYPE bote_status AS ENUM ('open', 'closed', 'awarded', 'cancelled');
CREATE TYPE notification_channel AS ENUM ('push', 'telegram', 'whatsapp', 'email');
CREATE TYPE notification_status AS ENUM ('queued', 'sent', 'failed', 'cancelled');
CREATE TYPE badge_code AS ENUM ('oracle', 'streak', 'sniper', 'joker_hit', 'comeback', 'perfect');

-- =========================================================
-- USUARIOS
-- =========================================================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           CITEXT NOT NULL UNIQUE,
    display_name    VARCHAR(60) NOT NULL,
    global_role     app_role NOT NULL DEFAULT 'user',
    avatar_url      TEXT,
    phone_e164      VARCHAR(20),
    timezone        VARCHAR(64) NOT NULL DEFAULT 'Europe/Madrid',
    locale          VARCHAR(10) NOT NULL DEFAULT 'es-ES',
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at      TIMESTAMPTZ,
    CONSTRAINT users_email_format CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
    CONSTRAINT users_phone_format CHECK (phone_e164 IS NULL OR phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
    CONSTRAINT users_display_name_len CHECK (char_length(trim(display_name)) BETWEEN 2 AND 60)
);

-- =========================================================
-- COMPETICIONES, TEMPORADAS, EQUIPOS Y JORNADAS
-- =========================================================
CREATE TABLE competitions (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider                  VARCHAR(40) NOT NULL,
    provider_competition_id   VARCHAR(64) NOT NULL,
    name                      VARCHAR(120) NOT NULL,
    country                   VARCHAR(80) NOT NULL,
    sport                     VARCHAR(30) NOT NULL DEFAULT 'football',
    is_active                 BOOLEAN NOT NULL DEFAULT TRUE,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (provider, provider_competition_id)
);

CREATE TABLE seasons (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competition_id     UUID NOT NULL REFERENCES competitions(id) ON DELETE RESTRICT,
    label              VARCHAR(20) NOT NULL,              -- '2026-27'
    provider_season    INTEGER,                            -- 2026
    starts_on          DATE NOT NULL,
    ends_on            DATE NOT NULL,
    status             season_status NOT NULL DEFAULT 'upcoming',
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (competition_id, label),
    CONSTRAINT seasons_dates CHECK (ends_on > starts_on)
);

CREATE TABLE teams (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(120) NOT NULL,
    short_name    VARCHAR(40),
    tla           VARCHAR(5),                              -- SEV, BET
    country       VARCHAR(80),
    crest_url     TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE team_provider_refs (
    team_id       UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    provider      VARCHAR(40) NOT NULL,
    external_id   VARCHAR(64) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (team_id, provider),
    UNIQUE (provider, external_id)
);

CREATE TABLE rounds (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    season_id    UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
    number       INTEGER NOT NULL CHECK (number > 0),
    name         VARCHAR(80) NOT NULL,                    -- 'Jornada 10'
    starts_at    TIMESTAMPTZ,
    ends_at      TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (season_id, number),
    CONSTRAINT rounds_dates CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at >= starts_at)
);

CREATE TABLE matches (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    season_id             UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
    round_id              UUID REFERENCES rounds(id) ON DELETE SET NULL,
    home_team_id          UUID NOT NULL REFERENCES teams(id) ON DELETE RESTRICT,
    away_team_id          UUID NOT NULL REFERENCES teams(id) ON DELETE RESTRICT,
    kickoff_at            TIMESTAMPTZ NOT NULL,
    venue                 TEXT,
    status                match_status NOT NULL DEFAULT 'scheduled',
    home_goals            SMALLINT CHECK (home_goals BETWEEN 0 AND 99),
    away_goals            SMALLINT CHECK (away_goals BETWEEN 0 AND 99),
    result_sign           CHAR(1) GENERATED ALWAYS AS (
                              (CASE
                                  WHEN home_goals IS NULL OR away_goals IS NULL THEN NULL
                                  WHEN home_goals > away_goals THEN '1'
                                  WHEN home_goals = away_goals THEN 'X'
                                  ELSE '2'
                              END)::CHAR(1)
                          ) STORED,
    provider              VARCHAR(40) NOT NULL,
    provider_fixture_id   VARCHAR(64) NOT NULL,
    last_synced_at        TIMESTAMPTZ,
    settled_at            TIMESTAMPTZ,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (provider, provider_fixture_id),
    CONSTRAINT matches_distinct_teams CHECK (home_team_id <> away_team_id),
    CONSTRAINT matches_finished_has_score CHECK (
        status <> 'finished' OR (home_goals IS NOT NULL AND away_goals IS NOT NULL)
    )
);

CREATE INDEX idx_matches_kickoff ON matches (kickoff_at);
CREATE INDEX idx_matches_status_kickoff ON matches (status, kickoff_at);
CREATE INDEX idx_matches_season_round ON matches (season_id, round_id);

-- =========================================================
-- PORRAS Y MIEMBROS
-- =========================================================
CREATE TABLE pools (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id          UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    competition_id    UUID NOT NULL REFERENCES competitions(id) ON DELETE RESTRICT,
    season_id         UUID NOT NULL REFERENCES seasons(id) ON DELETE RESTRICT,
    name              VARCHAR(80) NOT NULL,
    slug              VARCHAR(80) NOT NULL UNIQUE,
    invite_code       VARCHAR(12) NOT NULL UNIQUE
                      DEFAULT upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
    scope             pool_scope NOT NULL DEFAULT 'tracked_teams',
    entry_fee_cents   INTEGER NOT NULL DEFAULT 0 CHECK (entry_fee_cents >= 0),
    currency          CHAR(3) NOT NULL DEFAULT 'EUR',
    payment_phone_e164 VARCHAR(20),
    payment_instructions VARCHAR(280),
    lock_minutes      SMALLINT NOT NULL DEFAULT 15 CHECK (lock_minutes BETWEEN 0 AND 1440),
    status            pool_status NOT NULL DEFAULT 'draft',
    rules_locked_at   TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT pools_currency_iso CHECK (currency ~ '^[A-Z]{3}$'),
    CONSTRAINT pools_payment_phone_format CHECK (
        payment_phone_e164 IS NULL OR payment_phone_e164 ~ '^\+[1-9][0-9]{7,14}$'
    )
);

CREATE INDEX idx_pools_owner ON pools (owner_id);
CREATE INDEX idx_pools_season ON pools (season_id);

CREATE TABLE pool_tracked_teams (
    pool_id    UUID NOT NULL REFERENCES pools(id) ON DELETE CASCADE,
    team_id    UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (pool_id, team_id)
);

CREATE TABLE pool_members (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id      UUID NOT NULL REFERENCES pools(id) ON DELETE CASCADE,
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role         member_role NOT NULL DEFAULT 'player',
    status       member_status NOT NULL DEFAULT 'active',
    fee_exempt   BOOLEAN NOT NULL DEFAULT FALSE,
    joined_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (pool_id, user_id)
);

CREATE INDEX idx_pool_members_user ON pool_members (user_id);
CREATE INDEX idx_pool_members_pool_status ON pool_members (pool_id, status);

-- =========================================================
-- REGLAS DE PUNTUACIÓN VERSIONADAS
-- =========================================================
CREATE TABLE scoring_rules (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id                  UUID NOT NULL REFERENCES pools(id) ON DELETE CASCADE,
    version                  INTEGER NOT NULL CHECK (version > 0),
    exact_score_points       SMALLINT NOT NULL DEFAULT 3 CHECK (exact_score_points >= 0),
    correct_sign_points      SMALLINT NOT NULL DEFAULT 1 CHECK (correct_sign_points >= 0),
    joker_enabled            BOOLEAN NOT NULL DEFAULT TRUE,
    joker_multiplier         SMALLINT NOT NULL DEFAULT 2 CHECK (joker_multiplier >= 1),
    joker_limit_per_season   SMALLINT NOT NULL DEFAULT 1 CHECK (joker_limit_per_season >= 0),
    tiebreak_order           TEXT[] NOT NULL DEFAULT ARRAY['exact_hits', 'sign_hits', 'earliest_submission'],
    is_active                BOOLEAN NOT NULL DEFAULT TRUE,
    effective_from           TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by               UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (pool_id, version),
    CONSTRAINT scoring_rules_tiebreak_valid CHECK (
        array_length(tiebreak_order, 1) = 3
        AND tiebreak_order <@ ARRAY['exact_hits', 'sign_hits', 'earliest_submission']::TEXT[]
    )
);

CREATE UNIQUE INDEX uq_scoring_rules_active ON scoring_rules (pool_id) WHERE is_active;

-- =========================================================
-- PRONÓSTICOS Y BOLA DE ORO
-- =========================================================
CREATE TABLE predictions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id       UUID NOT NULL,
    user_id       UUID NOT NULL,
    match_id      UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    season_id     UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
    home_goals    SMALLINT NOT NULL CHECK (home_goals BETWEEN 0 AND 99),
    away_goals    SMALLINT NOT NULL CHECK (away_goals BETWEEN 0 AND 99),
    submitted_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_predictions_member
        FOREIGN KEY (pool_id, user_id) REFERENCES pool_members(pool_id, user_id) ON DELETE CASCADE,
    UNIQUE (pool_id, user_id, match_id)
);

CREATE INDEX idx_predictions_match ON predictions (match_id);
CREATE INDEX idx_predictions_pool_user ON predictions (pool_id, user_id);
CREATE INDEX idx_predictions_pool_submitted ON predictions (pool_id, submitted_at);

CREATE TABLE joker_usages (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id        UUID NOT NULL,
    user_id        UUID NOT NULL,
    season_id      UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
    match_id       UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    prediction_id  UUID NOT NULL UNIQUE REFERENCES predictions(id) ON DELETE CASCADE,
    used_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_joker_member
        FOREIGN KEY (pool_id, user_id) REFERENCES pool_members(pool_id, user_id) ON DELETE CASCADE
);

CREATE INDEX idx_joker_pool_user_season ON joker_usages (pool_id, user_id, season_id);

-- =========================================================
-- PUNTUACIÓN Y CLASIFICACIÓN
-- =========================================================
CREATE TABLE prediction_scores (
    prediction_id      UUID PRIMARY KEY REFERENCES predictions(id) ON DELETE CASCADE,
    pool_id            UUID NOT NULL,
    user_id            UUID NOT NULL,
    match_id           UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    scoring_rule_id    UUID NOT NULL REFERENCES scoring_rules(id) ON DELETE RESTRICT,
    exact_hit          BOOLEAN NOT NULL DEFAULT FALSE,
    sign_hit           BOOLEAN NOT NULL DEFAULT FALSE,
    base_points        SMALLINT NOT NULL DEFAULT 0 CHECK (base_points >= 0),
    joker_multiplier   SMALLINT NOT NULL DEFAULT 1 CHECK (joker_multiplier >= 1),
    awarded_points     SMALLINT NOT NULL DEFAULT 0 CHECK (awarded_points >= 0),
    settled_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_scores_member
        FOREIGN KEY (pool_id, user_id) REFERENCES pool_members(pool_id, user_id) ON DELETE CASCADE
);

CREATE INDEX idx_scores_pool ON prediction_scores (pool_id);
CREATE INDEX idx_scores_pool_user ON prediction_scores (pool_id, user_id);
CREATE INDEX idx_scores_match ON prediction_scores (match_id);

CREATE TABLE pool_standings (
    pool_id        UUID NOT NULL,
    user_id        UUID NOT NULL,
    played         SMALLINT NOT NULL DEFAULT 0 CHECK (played >= 0),
    exact_hits     SMALLINT NOT NULL DEFAULT 0 CHECK (exact_hits >= 0),
    sign_hits      SMALLINT NOT NULL DEFAULT 0 CHECK (sign_hits >= 0),
    joker_points   SMALLINT NOT NULL DEFAULT 0 CHECK (joker_points >= 0),
    total_points   SMALLINT NOT NULL DEFAULT 0 CHECK (total_points >= 0),
    position       SMALLINT NOT NULL CHECK (position > 0),
    tiebreak_at    TIMESTAMPTZ,
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (pool_id, user_id),
    CONSTRAINT fk_standings_member
        FOREIGN KEY (pool_id, user_id) REFERENCES pool_members(pool_id, user_id) ON DELETE CASCADE
);

CREATE INDEX idx_standings_pool_position ON pool_standings (pool_id, position);

CREATE TABLE round_standings (
    round_id       UUID NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
    pool_id        UUID NOT NULL,
    user_id        UUID NOT NULL,
    match_points   SMALLINT NOT NULL DEFAULT 0 CHECK (match_points >= 0),
    exact_hits     SMALLINT NOT NULL DEFAULT 0 CHECK (exact_hits >= 0),
    sign_hits      SMALLINT NOT NULL DEFAULT 0 CHECK (sign_hits >= 0),
    joker_points   SMALLINT NOT NULL DEFAULT 0 CHECK (joker_points >= 0),
    position       SMALLINT NOT NULL CHECK (position > 0),
    tiebreak_at    TIMESTAMPTZ,
    calculated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (round_id, pool_id, user_id),
    CONSTRAINT fk_round_standings_member
        FOREIGN KEY (pool_id, user_id) REFERENCES pool_members(pool_id, user_id) ON DELETE CASCADE
);

CREATE INDEX idx_round_standings_pool_round ON round_standings (pool_id, round_id, position);

CREATE TABLE user_badges (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id     UUID NOT NULL,
    user_id     UUID NOT NULL,
    season_id   UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
    code        badge_code NOT NULL,
    metadata    JSONB NOT NULL DEFAULT '{}'::JSONB,
    awarded_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (pool_id, user_id, season_id, code),
    CONSTRAINT fk_badges_member
        FOREIGN KEY (pool_id, user_id) REFERENCES pool_members(pool_id, user_id) ON DELETE CASCADE
);

CREATE INDEX idx_user_badges_pool_season ON user_badges (pool_id, season_id);

-- =========================================================
-- CONTROL ECONÓMICO: SOLICITUDES, BOTE Y LEDGER
-- =========================================================
CREATE TABLE payment_requests (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id        UUID NOT NULL,
    user_id        UUID NOT NULL,
    season_id      UUID NOT NULL REFERENCES seasons(id) ON DELETE RESTRICT,
    amount_cents   INTEGER NOT NULL CHECK (amount_cents > 0),
    concept        VARCHAR(60) NOT NULL,                 -- 'PORRA-ARGOS-JUAN'
    token          UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    payment_uri    TEXT,                                 -- deep link bancario si existe
    status         payment_request_status NOT NULL DEFAULT 'pending',
    note           VARCHAR(280),
    created_by     UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    paid_at        TIMESTAMPTZ,
    confirmed_by   UUID REFERENCES users(id) ON DELETE SET NULL,
    confirmed_at   TIMESTAMPTZ,
    UNIQUE (pool_id, user_id, season_id),
    CONSTRAINT fk_payment_request_member
        FOREIGN KEY (pool_id, user_id) REFERENCES pool_members(pool_id, user_id) ON DELETE CASCADE,
    CONSTRAINT payment_requests_paid_consistency CHECK (
        status <> 'paid' OR (paid_at IS NOT NULL AND confirmed_at IS NOT NULL)
    )
);

CREATE INDEX idx_payment_requests_pool_status ON payment_requests (pool_id, status);

CREATE TABLE botes (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id       UUID NOT NULL REFERENCES pools(id) ON DELETE CASCADE,
    season_id     UUID NOT NULL REFERENCES seasons(id) ON DELETE RESTRICT,
    name          VARCHAR(80) NOT NULL,
    status        bote_status NOT NULL DEFAULT 'open',
    opened_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    closed_at     TIMESTAMPTZ,
    awarded_to    UUID REFERENCES users(id) ON DELETE SET NULL,
    awarded_at    TIMESTAMPTZ,
    notes         VARCHAR(500),
    CONSTRAINT botes_awarded_consistency CHECK (
        status <> 'awarded' OR (awarded_to IS NOT NULL AND awarded_at IS NOT NULL)
    )
);

CREATE TABLE transactions (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id              UUID NOT NULL REFERENCES pools(id) ON DELETE CASCADE,
    season_id            UUID NOT NULL REFERENCES seasons(id) ON DELETE RESTRICT,
    user_id              UUID REFERENCES users(id) ON DELETE SET NULL,
    bote_id              UUID REFERENCES botes(id) ON DELETE SET NULL,
    payment_request_id   UUID UNIQUE REFERENCES payment_requests(id) ON DELETE SET NULL,
    type                 transaction_type NOT NULL,
    direction            transaction_direction NOT NULL DEFAULT 'credit',
    status               transaction_status NOT NULL DEFAULT 'confirmed',
    method               payment_method NOT NULL DEFAULT 'bizum',
    amount_cents         INTEGER NOT NULL CHECK (amount_cents > 0),
    currency             CHAR(3) NOT NULL DEFAULT 'EUR',
    provider_reference   VARCHAR(120),
    concept              VARCHAR(140),
    occurred_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    recorded_by          UUID REFERENCES users(id) ON DELETE SET NULL,
    confirmed_by         UUID REFERENCES users(id) ON DELETE SET NULL,
    confirmed_at         TIMESTAMPTZ,
    notes                VARCHAR(500),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT transactions_currency_iso CHECK (currency ~ '^[A-Z]{3}$'),
    CONSTRAINT transactions_entry_fee_has_user CHECK (type <> 'entry_fee' OR user_id IS NOT NULL),
    CONSTRAINT transactions_confirmed_consistency CHECK (
        status <> 'confirmed' OR confirmed_at IS NOT NULL
    )
);

CREATE INDEX idx_transactions_pool_status ON transactions (pool_id, status);
CREATE INDEX idx_transactions_pool_season ON transactions (pool_id, season_id);
CREATE INDEX idx_transactions_user ON transactions (user_id);

-- =========================================================
-- NOTIFICACIONES Y AUDITORÍA
-- =========================================================
CREATE TABLE notification_preferences (
    user_id            UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    push_enabled       BOOLEAN NOT NULL DEFAULT TRUE,
    telegram_enabled   BOOLEAN NOT NULL DEFAULT FALSE,
    whatsapp_enabled   BOOLEAN NOT NULL DEFAULT FALSE,
    email_enabled      BOOLEAN NOT NULL DEFAULT TRUE,
    telegram_chat_id   BIGINT UNIQUE,
    quiet_hours_start  TIME,
    quiet_hours_end    TIME,
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE push_subscriptions (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    endpoint     TEXT NOT NULL UNIQUE,
    p256dh       TEXT NOT NULL,
    auth         TEXT NOT NULL,
    user_agent   TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_used_at TIMESTAMPTZ
);

CREATE TABLE notification_outbox (
    id             BIGSERIAL PRIMARY KEY,
    user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pool_id        UUID REFERENCES pools(id) ON DELETE CASCADE,
    channel        notification_channel NOT NULL,
    template_key   VARCHAR(60) NOT NULL,
    payload        JSONB NOT NULL DEFAULT '{}'::JSONB,
    dedupe_key     VARCHAR(160) NOT NULL UNIQUE,
    status         notification_status NOT NULL DEFAULT 'queued',
    attempts       SMALLINT NOT NULL DEFAULT 0,
    scheduled_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    sent_at        TIMESTAMPTZ,
    last_error     TEXT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_outbox_pending ON notification_outbox (status, scheduled_at);

CREATE TABLE audit_log (
    id             BIGSERIAL PRIMARY KEY,
    actor_user_id  UUID REFERENCES users(id) ON DELETE SET NULL,
    pool_id        UUID REFERENCES pools(id) ON DELETE SET NULL,
    action         VARCHAR(80) NOT NULL,
    entity_type    VARCHAR(60) NOT NULL,
    entity_id      TEXT,
    before_data    JSONB,
    after_data     JSONB,
    ip             INET,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_pool_created ON audit_log (pool_id, created_at DESC);

-- =========================================================
-- TRIGGERS: updated_at
-- =========================================================
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_competitions_updated BEFORE UPDATE ON competitions
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_seasons_updated BEFORE UPDATE ON seasons
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_teams_updated BEFORE UPDATE ON teams
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_rounds_updated BEFORE UPDATE ON rounds
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_matches_updated BEFORE UPDATE ON matches
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_pools_updated BEFORE UPDATE ON pools
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
CREATE TRIGGER trg_transactions_updated BEFORE UPDATE ON transactions
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- =========================================================
-- TRIGGER: coherencia competición/temporada en pools
-- =========================================================
CREATE OR REPLACE FUNCTION fn_validate_pool_season()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM seasons s
        WHERE s.id = NEW.season_id AND s.competition_id = NEW.competition_id
    ) THEN
        RAISE EXCEPTION 'La temporada % no pertenece a la competición %',
            NEW.season_id, NEW.competition_id USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_pools_validate_season_insert
BEFORE INSERT ON pools
FOR EACH ROW EXECUTE FUNCTION fn_validate_pool_season();

CREATE TRIGGER trg_pools_validate_season_update
BEFORE UPDATE OF season_id, competition_id ON pools
FOR EACH ROW EXECUTE FUNCTION fn_validate_pool_season();

-- =========================================================
-- TRIGGER: alcance y cierre de pronósticos (autoridad server-side)
-- =========================================================
CREATE OR REPLACE FUNCTION fn_validate_prediction()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_match_season   UUID;
    v_kickoff        TIMESTAMPTZ;
    v_match_status   match_status;
    v_home_team      UUID;
    v_away_team      UUID;
    v_pool_season    UUID;
    v_lock_minutes   SMALLINT;
    v_scope          pool_scope;
BEGIN
    SELECT m.season_id, m.kickoff_at, m.status, m.home_team_id, m.away_team_id,
           p.season_id, p.lock_minutes, p.scope
      INTO v_match_season, v_kickoff, v_match_status, v_home_team, v_away_team,
           v_pool_season, v_lock_minutes, v_scope
      FROM matches m
      JOIN pools p ON p.id = NEW.pool_id
     WHERE m.id = NEW.match_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Partido o porra inexistente' USING ERRCODE = '23503';
    END IF;

    IF v_match_season <> v_pool_season THEN
        RAISE EXCEPTION 'El partido no pertenece a la temporada de la porra'
            USING ERRCODE = '23514';
    END IF;

    IF v_scope = 'tracked_teams' AND NOT EXISTS (
        SELECT 1 FROM pool_tracked_teams pt
        WHERE pt.pool_id = NEW.pool_id
          AND pt.team_id IN (v_home_team, v_away_team)
    ) THEN
        RAISE EXCEPTION 'El partido no está incluido en esta porra'
            USING ERRCODE = '23514';
    END IF;

    IF v_match_status NOT IN ('scheduled', 'postponed') THEN
        RAISE EXCEPTION 'El partido no admite pronósticos (estado %)', v_match_status
            USING ERRCODE = '23514';
    END IF;

    IF now() >= v_kickoff - make_interval(mins => v_lock_minutes) THEN
        RAISE EXCEPTION 'Pronóstico cerrado. El plazo terminó el %',
            (v_kickoff - make_interval(mins => v_lock_minutes)) USING ERRCODE = '23514';
    END IF;

    NEW.season_id := v_match_season;

    IF TG_OP = 'INSERT' THEN
        NEW.submitted_at := COALESCE(NEW.submitted_at, now());
    END IF;

    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_predictions_validate
BEFORE INSERT OR UPDATE ON predictions
FOR EACH ROW EXECUTE FUNCTION fn_validate_prediction();

-- =========================================================
-- TRIGGER: límite de Bola de Oro por temporada
-- =========================================================
CREATE OR REPLACE FUNCTION fn_validate_joker()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_pred       predictions%ROWTYPE;
    v_limit      SMALLINT;
    v_used       INTEGER;
    v_kickoff    TIMESTAMPTZ;
    v_status     match_status;
    v_lock       SMALLINT;
BEGIN
    SELECT * INTO v_pred FROM predictions WHERE id = NEW.prediction_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Pronóstico inexistente para la Bola de Oro'
            USING ERRCODE = '23503';
    END IF;

    IF v_pred.pool_id <> NEW.pool_id
       OR v_pred.user_id <> NEW.user_id
       OR v_pred.season_id <> NEW.season_id
       OR v_pred.match_id <> NEW.match_id THEN
        RAISE EXCEPTION 'La Bola de Oro no coincide con el pronóstico'
            USING ERRCODE = '23514';
    END IF;

    SELECT m.kickoff_at, m.status, p.lock_minutes
      INTO v_kickoff, v_status, v_lock
      FROM matches m
      JOIN pools p ON p.id = NEW.pool_id
     WHERE m.id = NEW.match_id;

    IF v_status NOT IN ('scheduled', 'postponed')
       OR now() >= v_kickoff - make_interval(mins => v_lock) THEN
        RAISE EXCEPTION 'La Bola de Oro solo puede asignarse antes del cierre'
            USING ERRCODE = '23514';
    END IF;

    SELECT joker_limit_per_season INTO v_limit
      FROM scoring_rules
     WHERE pool_id = NEW.pool_id AND is_active = TRUE;

    IF v_limit IS NULL THEN
        RAISE EXCEPTION 'La porra no tiene reglas activas' USING ERRCODE = '23514';
    END IF;

    PERFORM pg_advisory_xact_lock(
        hashtextextended(NEW.pool_id::text || ':' || NEW.user_id::text || ':' || NEW.season_id::text, 0)
    );

    SELECT count(*) INTO v_used
      FROM joker_usages
     WHERE pool_id = NEW.pool_id
       AND user_id = NEW.user_id
       AND season_id = NEW.season_id;

    IF v_used >= v_limit THEN
        RAISE EXCEPTION 'Límite de Bola de Oro alcanzado (% por temporada)', v_limit
            USING ERRCODE = '23514';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_joker_validate
BEFORE INSERT ON joker_usages
FOR EACH ROW EXECUTE FUNCTION fn_validate_joker();

CREATE OR REPLACE FUNCTION fn_validate_joker_delete()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_kickoff  TIMESTAMPTZ;
    v_status   match_status;
    v_lock     SMALLINT;
BEGIN
    SELECT m.kickoff_at, m.status, p.lock_minutes
      INTO v_kickoff, v_status, v_lock
      FROM matches m
      JOIN pools p ON p.id = OLD.pool_id
     WHERE m.id = OLD.match_id;

    IF v_status IN ('cancelled', 'abandoned') THEN
        RETURN OLD;
    END IF;

    IF v_status NOT IN ('scheduled', 'postponed')
       OR now() >= v_kickoff - make_interval(mins => v_lock) THEN
        RAISE EXCEPTION 'La Bola de Oro no puede retirarse después del cierre'
            USING ERRCODE = '23514';
    END IF;

    RETURN OLD;
END;
$$;

CREATE TRIGGER trg_joker_validate_delete
BEFORE DELETE ON joker_usages
FOR EACH ROW EXECUTE FUNCTION fn_validate_joker_delete();

-- =========================================================
-- VISTAS DE CONTROL ECONÓMICO
-- =========================================================
CREATE OR REPLACE VIEW v_pool_balance AS
SELECT
    p.id AS pool_id,
    p.season_id,
    COALESCE(SUM(
        CASE WHEN t.status = 'confirmed' AND t.type = 'entry_fee'
             THEN t.amount_cents ELSE 0 END
    ), 0) AS collected_cents,
    COALESCE(SUM(
        CASE WHEN t.status = 'confirmed' AND t.type = 'payout'
             THEN t.amount_cents ELSE 0 END
    ), 0) AS payouts_cents,
    COALESCE(SUM(
        CASE WHEN t.status = 'confirmed'
             THEN CASE WHEN t.direction = 'credit' THEN t.amount_cents ELSE -t.amount_cents END
             ELSE 0 END
    ), 0) AS balance_cents,
    COUNT(DISTINCT CASE
        WHEN t.status = 'confirmed' AND t.type = 'entry_fee' THEN t.user_id
    END) AS paying_members
FROM pools p
LEFT JOIN transactions t ON t.pool_id = p.id
GROUP BY p.id, p.season_id;

CREATE OR REPLACE VIEW v_member_payments AS
SELECT
    pm.pool_id,
    pm.user_id,
    u.display_name,
    pm.fee_exempt,
    COALESCE(pr.amount_cents, p.entry_fee_cents) AS amount_due_cents,
    CASE
        WHEN pm.fee_exempt OR pr.status = 'waived' THEN 'waived'
        WHEN EXISTS (
            SELECT 1 FROM transactions t
            WHERE t.pool_id = pm.pool_id
              AND t.user_id = pm.user_id
              AND t.type = 'entry_fee'
              AND t.status = 'confirmed'
        ) THEN 'paid'
        WHEN pr.status = 'paid' THEN 'paid'
        ELSE 'pending'
    END AS payment_status,
    pr.id AS payment_request_id,
    pr.status AS request_status,
    pr.concept,
    pr.paid_at
FROM pool_members pm
JOIN pools p ON p.id = pm.pool_id
JOIN users u ON u.id = pm.user_id
LEFT JOIN payment_requests pr
       ON pr.pool_id = pm.pool_id
      AND pr.user_id = pm.user_id
      AND pr.season_id = p.season_id
WHERE pm.status = 'active';

COMMIT;
```

### 3.1 Decisiones de modelado relevantes

| Decisión | Motivo |
|---|---|
| `pools` separada de `competitions` | Permite varias porras sobre la misma liga y añadir equipos sin tocar el esquema |
| `pool_tracked_teams` | Modela el filtro Sevilla/Betis; si se amplía a toda LaLiga, se cambia `scope` a `full_competition` |
| `scoring_rules` versionada | Auditoría y fairness si el admin cambia puntos; los `prediction_scores` guardan la versión aplicada |
| `prediction_scores` separada de `predictions` | Permite recalcular sin perder pronósticos y auditar cada liquidación |
| `joker_usages` separada | El multiplicador es un evento con límite y fecha, no un booleano ambiguo |
| `transactions` como ledger inmutable | Los saldos se derivan; nunca se edita un pago confirmado, se compensa con un ajuste |
| `payment_requests` separada | Gestiona el estado "Pendiente/Pagado" y el enlace de cobro sin acoplar a la pasarela |
| `round_standings` | Alimenta "Rey de la Jornada" y la infografía sin recalcular al vuelo |
| `notification_outbox` con `dedupe_key` | Evita recordatorios duplicados si un job se reintenta |
| `result_sign` generado | El signo 1X2 se deriva del marcador; no puede quedar inconsistente |
| `tiebreak_at` en standings | Materializa el tercer criterio de desempate de forma determinista, tanto en la general como en cada jornada |

**Desnormalizaciones controladas:** `predictions.season_id`, `prediction_scores.pool_id/user_id`, `round_standings` y `user_badges` replican claves para simplificar constraints, índices y consultas. No son fuente de verdad: se mantienen mediante triggers, jobs de recálculo y claves foráneas compuestas. Cualquier cambio debe propagarse en la misma transacción o en el worker idempotente.

### 3.2 Reglas de integridad que el backend debe reforzar

Además de los triggers, la capa de servicio debe:

- Verificar que el usuario autenticado es el `user_id` del pronóstico.
- Impedir pronosticar si la porra no está `active` o el miembro está suspendido.
- Impedir modificar reglas si `pools.rules_locked_at` no es nulo.
- Impedir confirmar dos veces la misma `payment_request` (la unicidad de `transactions.payment_request_id` lo protege a nivel SQL).
- Registrar en `audit_log` toda acción de admin con `before_data` y `after_data`.
- No borrar transacciones confirmadas; usar `refund` o `adjustment` en sentido contrario.
- No borrar físicamente miembros ni porras con actividad; usar `status='left'` o archivar. Los triggers de Bola de Oro impiden retirarla después del cierre.

---

## 4. Especificación Funcional de Módulos

### 4.1 Onboarding y acceso

**Objetivo:** que un amigo pase de recibir un enlace a pronosticar en menos de 60 segundos.

**Flujo:**

1. El admin comparte `https://app.porraargos.es/j/{invite_code}`.
2. El jugador introduce su email o usa Google.
3. Recibe un magic link; al volver, la app le pide un nombre visible y acepta términos/privacidad.
4. Se crea `users` + `pool_members` con rol `player`.
5. Se le muestra la jornada y un aviso de cuota si procede.
6. Si ya es miembro, el enlace le lleva directamente a la jornada.

**Requisitos:**

- El enlace de invitación debe poder rotarse si se filtra.
- El admin puede invitar por email y reenviar el enlace.
- Un usuario puede pertenecer a varias porras; la app recuerda la última.
- No se permite registro a menores de 18 años (checkbox explícito).
- Deep link PWA: si la app está instalada, abrir en modo standalone.

### 4.2 Configuración de la porra (admin)

**Parámetros configurables:**

| Parámetro | Valor por defecto | Límites |
|---|---|---|
| Nombre y slug | — | 3-80 caracteres |
| Competición y temporada | LaLiga 2026-27 | Debe existir en `seasons` |
| Equipos seguidos | Sevilla FC, Real Betis | Al menos 1 si `scope=tracked_teams` |
| Cuota | 10,00 € | 0-500 € |
| Moneda | EUR | ISO-4217 |
| Minutos de cierre | 15 | 0-1440 |
| Puntos exacto | 3 | 0-20 |
| Puntos signo | 1 | 0-20 |
| Bola de Oro | Activada, x2, 1 por temporada | 0-5 usos, x1-x3 |
| Desempates | exactos → signos → envío más temprano | Fijo en MVP |
| Reparto del bote | 60/30/10 (editable) | Solo informativo en MVP |

**Regla de bloqueo de reglas:** una vez liquidado el primer partido de la porra, `rules_locked_at` se fija y no se pueden cambiar puntos ni multiplicador. Los cambios se aplican creando una nueva versión para la temporada siguiente. Esto evita agravios comparativos a mitad de temporada.

Al crear una porra, el sistema inserta al creador en `pool_members` con rol `owner` y crea la primera versión de `scoring_rules`. La porra no pasa a `active` hasta tener al menos un equipo seguido (si aplica), reglas y datos de cobro configurados.

### 4.3 Módulo de pronósticos

#### 4.3.1 Experiencia de usuario

- Pantalla "Jornada" con tarjetas por partido:
  - Escudos, nombres, hora local y cuenta atrás.
  - Dos steppers grandes `−` / `+` para goles local y visitante.
  - Botón "Bola de Oro" visible solo si está disponible y el partido no ha empezado.
  - Estado visual: `Abierto`, `Guardado`, `Cerrado`, `En juego`, `Finalizado`.
- **Guardado optimista** por partido al cambiar el marcador, con debounce de 400 ms.
- **Borrador local** en Zustand + IndexedDB: si se cae la conexión, se conserva y se reintenta.
- **Confirmación global** "Guardar jornada" que envía en lote; cada partido sigue siendo independiente.
- **Accesibilidad:** objetivos táctiles ≥ 44 px, contraste AA, soporte de lector de pantalla.

#### 4.3.2 Reglas de negocio

1. Solo se pronostican partidos de la temporada de la porra y, si `scope=tracked_teams`, con al menos uno de los equipos seguidos.
2. El cierre es **por partido**: `now() >= kickoff_at - lock_minutes`. No se puede escribir después.
3. La validación es **server-side y en base de datos** (trigger `fn_validate_prediction`). El frontend solo deshabilita por UX.
4. Se permite editar el marcador hasta el cierre; `submitted_at` conserva el primer envío y `updated_at` refleja la última edición.
5. Un partido `postponed` con nueva fecha reabre la ventana hasta el nuevo cierre.
6. Un partido `cancelled` o `abandoned` no puntúa; si tenía Bola de Oro, se elimina el uso y se devuelve el límite.
7. No se permiten marcadores negativos ni superiores a 99.
8. El jugador puede pronosticar partidos de forma individual; no es obligatorio completar toda la jornada.
9. Si el jugador no pronostica, obtiene 0 puntos en ese partido; no hay pronóstico por defecto.

#### 4.3.3 API

```http
GET    /api/v1/pools/:poolId/rounds/current
GET    /api/v1/pools/:poolId/matches?from=...&to=...
GET    /api/v1/pools/:poolId/predictions/me
PUT    /api/v1/pools/:poolId/predictions/:matchId
POST   /api/v1/pools/:poolId/predictions/bulk
DELETE /api/v1/pools/:poolId/predictions/:matchId
POST   /api/v1/pools/:poolId/joker
DELETE /api/v1/pools/:poolId/joker/:matchId
```

**Request de pronóstico:**

```json
{
  "homeGoals": 2,
  "awayGoals": 1,
  "useJoker": false
}
```

**Respuesta:**

```json
{
  "predictionId": "uuid",
  "matchId": "uuid",
  "homeGoals": 2,
  "awayGoals": 1,
  "submittedAt": "2026-10-24T18:02:11Z",
  "deadlineAt": "2026-10-25T19:45:00Z",
  "jokerApplied": false,
  "status": "saved"
}
```

**Errores esperados:** `409 PREDICTION_CLOSED`, `403 NOT_POOL_MEMBER`, `422 MATCH_OUT_OF_SCOPE`, `409 JOKER_LIMIT_REACHED`.

### 4.4 Motor de puntuación

#### 4.4.1 Cálculo

Para cada partido `finished` con marcador:

```text
exact_hit      = (pred.home_goals == match.home_goals) AND (pred.away_goals == match.away_goals)
sign_hit       = sign(pred) == sign(match)
base_points    = exact_hit ? exact_score_points : (sign_hit ? correct_sign_points : 0)
multiplier     = joker aplicado a ese partido ? joker_multiplier : 1
awarded_points = base_points * multiplier
```

- Un **resultado exacto no suma** los puntos de signo: 3 puntos en total, no 4.
- `sign_hit` incluye los exactos (todo exacto es también acierto de signo). Esto hace coherente el desempate "mayor nº de aciertos 1X2".
- La Bola de Oro multiplica los puntos del partido elegido. Un fallo con Bola de Oro sigue siendo 0.
- Los puntos son `SMALLINT`; con 2-4 partidos por jornada y 38 jornadas, el máximo es holgado.

#### 4.4.2 Clasificación y desempates

Orden de `pool_standings`:

1. `total_points` DESC.
2. `exact_hits` DESC.
3. `sign_hits` DESC.
4. `tiebreak_at` ASC, donde `tiebreak_at = MIN(submitted_at)` de los pronósticos del jugador en la temporada. Gana quien envió antes su primer pronóstico.
5. `user_id` ASC como último recurso determinista.

> **Nota de producto:** el criterio 4 premia la prontitud. Si el grupo prefiere "quien envió antes el último pronóstico de la jornada", se cambia a `MAX(submitted_at) ASC` sin tocar el esquema. Debe quedar escrito en las bases de la porra antes del lanzamiento.

**Rey de la Jornada:** jugador con más `match_points` en la jornada. Desempate: exactos, signos, envío más temprano en esa jornada, `user_id`.

#### 4.4.3 Idempotencia y recálculo

El worker `settle-match` se ejecuta cuando un partido pasa a `finished`:

1. Adquiere `pg_try_advisory_xact_lock(hashtext('settle:' || match_id))`.
2. Si `matches.settled_at IS NOT NULL` y no hay corrección forzada, termina.
3. Carga reglas activas de cada porra afectada.
4. Calcula y hace upsert en `prediction_scores` por `prediction_id`.
5. Recalcula **completo** `pool_standings` y `round_standings` de la porra (N pequeño; evita drift incremental).
6. Marca `matches.settled_at = now()`.
7. Encola infografía si la jornada está completa y notificaciones de resultado.

**Correcciones:** si el proveedor cambia un marcador después del FT, el job se ejecuta con `force=true`, actualiza `prediction_scores` y recalcula. Se registra en `audit_log`.

**SQL de referencia para la agregación:**

```sql
WITH members AS (
    SELECT pool_id, user_id
    FROM pool_members
    WHERE pool_id = $1 AND status = 'active'
),
agg AS (
    SELECT
        m.pool_id,
        m.user_id,
        COUNT(ps.prediction_id)::SMALLINT AS played,
        COUNT(ps.prediction_id) FILTER (WHERE ps.exact_hit)::SMALLINT AS exact_hits,
        COUNT(ps.prediction_id) FILTER (WHERE ps.sign_hit)::SMALLINT AS sign_hits,
        COALESCE(SUM(ps.awarded_points - ps.base_points)
                 FILTER (WHERE ps.joker_multiplier > 1), 0)::SMALLINT AS joker_points,
        COALESCE(SUM(ps.awarded_points), 0)::SMALLINT AS total_points,
        MIN(p.submitted_at) AS tiebreak_at
    FROM members m
    LEFT JOIN prediction_scores ps
           ON ps.pool_id = m.pool_id AND ps.user_id = m.user_id
    LEFT JOIN predictions p ON p.id = ps.prediction_id
    GROUP BY m.pool_id, m.user_id
),
ranked AS (
    SELECT *,
           ROW_NUMBER() OVER (
               ORDER BY total_points DESC,
                        exact_hits DESC,
                        sign_hits DESC,
                        tiebreak_at ASC,
                        user_id ASC
           )::SMALLINT AS position
    FROM agg
)
INSERT INTO pool_standings (
    pool_id, user_id, played, exact_hits, sign_hits,
    joker_points, total_points, position, tiebreak_at, updated_at
)
SELECT pool_id, user_id, played, exact_hits, sign_hits,
       joker_points, total_points, position, tiebreak_at, now()
FROM ranked
ON CONFLICT (pool_id, user_id) DO UPDATE SET
    played = EXCLUDED.played,
    exact_hits = EXCLUDED.exact_hits,
    sign_hits = EXCLUDED.sign_hits,
    joker_points = EXCLUDED.joker_points,
    total_points = EXCLUDED.total_points,
    position = EXCLUDED.position,
    tiebreak_at = EXCLUDED.tiebreak_at,
    updated_at = now();
```

`round_standings` se calcula análogamente filtrando `matches.round_id = $2` y agregando solo los partidos de esa jornada. Debe partir igualmente de todos los miembros activos, para que quien no pronosticó aparezca con 0 puntos. Su `tiebreak_at` es el `MIN(submitted_at)` de los pronósticos de esa jornada. El worker fija `pools.rules_locked_at` la primera vez que liquida un partido.

### 4.5 Clasificación, gamificación y retención

**Pantalla "Tabla":**

- Podio visual con los tres primeros y su variación respecto a la jornada anterior (`▲`, `▼`, `=`).
- Lista completa con: posición, alias, puntos, exactos, signos, Bola de Oro usada y racha.
- Filtro "General" / "Jornada" y selector de jornada histórica.
- Tarjeta "Rey de la Jornada" con avatar y puntos.
- Indicador de "remontada posible": diferencia de puntos respecto al líder y partidos restantes.

**Medallas simbólicas (sin valor económico):**

| Medalla | Criterio |
|---|---|
| `Oráculo` | 3 o más resultados exactos en una jornada |
| `Racha` | 5 jornadas consecutivas puntuando |
| `Francotirador` | ≥ 50 % de exactos en la temporada |
| `Bola de Oro` | Acertar un partido con Bola de Oro |
| `Remontada` | Ganar una jornada saliendo desde la segunda mitad de la tabla |
| `Invicto` | No fallar el pronóstico en una jornada completa |

Las medallas se calculan en el worker de standings y se persisten en `user_badges`; son idempotentes por `(pool_id, user_id, season_id, code)` y no alteran la puntuación.

**Anti-abandono:**

- Recordatorio personalizado solo a quien tiene partidos pendientes, nunca spam general.
- Resumen "Te faltan 2 partidos y quedan 3 horas".
- Mensaje de recap con la mejor remontada y el líder.
- Historial visible de la temporada para dar sensación de progreso.

### 4.6 Panel del Admin y Control de Bote

#### 4.6.1 Dashboard de saldos

Vista principal con una fila por miembro:

| Columna | Contenido |
|---|---|
| Jugador | Alias y avatar |
| Estado | `Pagado` / `Pendiente` / `Exento` con color |
| Importe | Cuota configurada |
| Solicitud | Fecha de generación y estado |
| Acciones | `Solicitar`, `Confirmar`, `Eximir`, `Deshacer` |

**Indicadores superiores:** recaudado, pendiente, bote total, pagadores, morosos.

#### 4.6.2 Cobro anti-fricción

1. El admin pulsa **"Generar solicitudes"**. La app crea una `payment_request` por miembro con:
   - Importe y moneda.
   - Concepto único: `PORRA-{SLUG}-{ALIAS}` (máx. 60 caracteres).
   - Token y enlace público `https://app.porraargos.es/pay/{token}`.
   - Texto listo para copiar/pegar en WhatsApp.
2. El jugador abre el enlace y ve: importe, concepto, teléfono Bizum del organizador (configurado por el admin), botón "Copiar concepto" y botón "Abrir Bizum" si el banco soporta deep link.
3. El jugador paga manualmente desde su app bancaria.
4. El admin recibe el Bizum y pulsa **"Confirmar pago"** en la fila. En una sola transacción SQL:
   - Se marca `payment_request.status = 'paid'`.
   - Se crea `transactions` con `type='entry_fee'`, `direction='credit'`, `status='confirmed'`.
   - Se registra `audit_log`.
5. El dashboard actualiza el bote al instante.

**Limitación técnica de Bizum:** no existe un deep link universal y público de Bizum para iniciar un pago; cada entidad usa esquemas propios. Por eso el MVP prioriza **texto copiable + concepto único + QR opcional**. El campo `payment_uri` permite añadir un enlace bancario si el grupo lo conoce. No se debe prometer un botón mágico que todos los bancos soporten.

Si la cuota es 0, no se generan solicitudes y todos los miembros figuran como `Exento`. Si falta `payment_phone_e164`, el admin debe completarlo antes de generar solicitudes; la app lo valida y muestra un aviso.

**Conciliación semiautomática (fase 1.5):**

- Importar un CSV del extracto bancario.
- Matching por importe + concepto normalizado.
- Pantalla de revisión con coincidencias sugeridas y confirmación en lote.
- No se integra PSD2 ni scraping bancario en el MVP.

#### 4.6.3 Bote y premios

- El bote se **deriva** de `v_pool_balance`, no se escribe a mano.
- El admin define el reparto informativo (por ejemplo 60 % / 30 % / 10 %).
- Al cerrar la temporada, se registran `payout` como transacciones `debit` con `bote_id`.
- La app muestra "Bote actual", "Pendiente de cobro" y "Ya repartido".
- Nunca se ejecuta una transferencia desde la plataforma.

#### 4.6.4 Cumplimiento legal y SEPBLAC

- La app **no es una pasarela de pago** ni un monedero: no retiene, no transmite ni distribuye fondos.
- El organizador es el único receptor y pagador; la app solo registra el estado.
- Se evita cualquier comisión de la plataforma sobre el bote (`rake = 0`), cuotas, odds o captación pública.
- Se muestran términos y condiciones claros: porra privada, sin ánimo de lucro, solo mayores de 18 años.
- Política de privacidad RGPD: base jurídica, finalidad, conservación, derechos y encargado de tratamiento.
- Los datos personales se minimizan y no se ceden a terceros salvo proveedores necesarios (auth, email, hosting).
- Si el grupo crece, se publicita o se cobra comisión, debe revisarse la licencia de juego y las obligaciones SEPBLAC con asesoría legal. La arquitectura permite activar KYC/PSP en el futuro, pero no forma parte del MVP.

### 4.7 Generador de infografías para WhatsApp

#### 4.7.1 Contenido de la tarjeta

- Cabecera: nombre de la porra, jornada y fecha.
- Podio: top 3 con alias, puntos y movimiento.
- "Rey de la Jornada": alias, puntos y aciertos.
- Resto de la tabla (hasta 10-12 posiciones; si hay más, top 10 + "y N más").
- Próxima jornada y fecha límite.
- Pie: QR/enlace de invitación, marca discreta de la app.
- Formato: **1080 × 1350 px** para feed y **1080 × 1920 px** para stories; PNG.

#### 4.7.2 Pipeline técnico

```mermaid
flowchart LR
    A[Job round:finished] --> B[Consulta standings + round_standings]
    B --> C[Satori renderiza JSX a SVG]
    C --> D[resvg convierte SVG a PNG]
    D --> E[Sube a R2 con caché]
    E --> F[Guarda URL en round_metadata]
    F --> G[Web Share API / Telegram sendPhoto]
```

- Renderizado **en servidor**, determinista y sin Chromium.
- Fuentes empaquetadas (Inter + una display) para evitar fallos de red.
- Cache key: `pool/{poolId}/round/{roundId}/{standingsUpdatedAt}.png`; invalidar al recalcular.
- Generación on-demand desde el panel si el admin quiere regenerar.
- La imagen se comparte con **Web Share API Level 2** (adjunta el archivo en móvil) y fallback de descarga.
- **WhatsApp:** `https://wa.me/?text=` solo permite texto; la imagen se comparte desde el share sheet del sistema. Para envío automático de imágenes sería necesaria la WhatsApp Cloud API con plantillas aprobadas (fase 2).
- **Telegram:** el bot puede enviar la foto directamente al grupo con `sendPhoto`, lo que convierte a Telegram en el canal de mayor automatización del MVP.

#### 4.7.3 Reglas de generación

- Se genera al completarse todos los partidos de la jornada, o cuando el admin lo fuerza.
- No se genera una infografía con partidos en `live` salvo que el admin lo solicite como "provisional".
- Si hay empate en el podio, se muestra el desempate aplicado en tooltip o nota.
- La tarjeta no incluye datos personales sensibles (solo alias).
- Se evita usar escudos oficiales si no se dispone de licencia; se priorizan nombres, colores y tipografía.

### 4.8 Notificaciones y bot

#### 4.8.1 Eventos

| Evento | Momento | Destinatario | Canal |
|---|---|---|---|
| Bienvenida | Al unirse | Jugador | Email + Push |
| Recordatorio de pronóstico | 24 h antes del primer partido pendiente | Jugador con pendientes | Push + Telegram |
| Último aviso | 30 min antes del cierre | Jugador con pendientes | Push + Telegram |
| Pronóstico cerrado | Al cierre | Jugador que ya pronosticó | Push (opcional) |
| Resultado y puntos | Al liquidar el partido | Todos | Push + Telegram |
| Resumen de jornada | Al completar la jornada | Todos | Telegram + Push + enlace a imagen |
| Pago pendiente | Al generar solicitudes y a los 3 días | Moroso | Email + Push |
| Pago confirmado | Al confirmar el admin | Jugador | Push |
| Cambio de horario | Al detectar reschedule | Afectados | Push + Telegram |

#### 4.8.2 Reglas

- **Deduplicación:** `notification_outbox.dedupe_key` único, por ejemplo `deadline:{roundId}:{userId}:24h`.
- **Horas de silencio:** por defecto 23:00-09:00; no se envían recordatorios en esa franja salvo resultado de partido en vivo (configurable).
- **Opt-in:** push y Telegram requieren consentimiento; email transaccional siempre para eventos de cuenta.
- **Reintentos:** 3 intentos con backoff; tras fallar, se marca `failed` y se alerta.
- **Telegram:** vinculación con token de un solo uso desde el perfil. Comandos: `/start`, `/jornada`, `/tabla`, `/pago`, `/baja`.
- **WhatsApp:** en MVP solo compartir manualmente; la API Cloud queda para fase 2 con plantillas aprobadas, opt-in explícito y control de costes. No usar librerías no oficiales de WhatsApp Web (riesgo de bloqueo y de cumplimiento).
- **Push PWA:** VAPID; suscripción por dispositivo; limpieza de endpoints 404/410.

### 4.9 Sincronización y administración de partidos

**Panel de admin:**

- Próxima jornada con estado de sincronización y último error.
- Botón "Sincronizar ahora".
- Tabla de partidos con estado, marcador, hora y origen.
- Edición manual controlada de marcador/estado (solo superadmin o admin con confirmación), registrada en auditoría.
- Botón "Recalcular porra" y "Forzar liquidación".
- Log de jobs con duración, resultado y errores.

**Reglas de negocio:**

- El resultado oficial es el del proveedor; la edición manual existe solo para corregir incidencias y debe quedar auditada.
- Un partido solo se liquida si `status='finished'` y ambos marcadores existen.
- Si el proveedor marca `FT` pero luego corrige, se permite reprocesar.
- Si un partido se cancela, se eliminan sus `prediction_scores` y se recalcula. La Bola de Oro se devuelve.
- Si se detecta un partido nuevo dentro del alcance de la porra, se crea y se notifica.

### 4.10 Resumen de API

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| POST | `/api/v1/auth/magic-link` | Público | Enviar enlace de acceso |
| GET | `/api/v1/me` | Jugador | Perfil y porras |
| POST | `/api/v1/pools/join/:inviteCode` | Jugador | Unirse a una porra |
| GET | `/api/v1/pools/:id` | Miembro | Configuración pública de la porra |
| GET | `/api/v1/pools/:id/rounds/current` | Miembro | Jornada actual con partidos y pronósticos |
| GET | `/api/v1/pools/:id/standings` | Miembro | Clasificación general |
| GET | `/api/v1/pools/:id/rounds/:roundId/standings` | Miembro | Clasificación de jornada |
| PUT | `/api/v1/pools/:id/predictions/:matchId` | Miembro | Crear/editar pronóstico |
| POST | `/api/v1/pools/:id/predictions/bulk` | Miembro | Guardar varios pronósticos |
| POST | `/api/v1/pools/:id/joker` | Miembro | Asignar Bola de Oro |
| GET | `/api/v1/pools/:id/payments/me` | Miembro | Estado de pago y enlace |
| GET | `/api/v1/pools/:id/admin/payments` | Admin | Dashboard de saldos |
| POST | `/api/v1/pools/:id/admin/payment-requests` | Admin | Generar solicitudes |
| POST | `/api/v1/payment-requests/:id/confirm` | Admin | Confirmar pago en 1 clic |
| POST | `/api/v1/payment-requests/:id/waive` | Admin | Eximir pago |
| POST | `/api/v1/pools/:id/admin/transactions` | Admin | Registrar ajuste o payout |
| POST | `/api/v1/pools/:id/admin/sync` | Admin | Forzar sincronización |
| POST | `/api/v1/matches/:id/recalculate` | Admin | Recalcular partido |
| GET | `/api/v1/pools/:id/share/round/:roundId.png` | Miembro | Infografía cacheada |
| POST | `/api/v1/telegram/webhook` | Público firmado | Bot de Telegram |
| GET | `/health` | Público | Healthcheck |

**Convenciones:** REST + JSON, errores RFC 7807, paginación por cursor, idempotency key en POST sensibles, OpenAPI generado desde Zod.

---

## 5. Estrategia de Despliegue y Plan de Implementación

### 5.1 Entornos y topología

| Entorno | Uso | Infraestructura |
|---|---|---|
| **Local** | Desarrollo | Docker Compose: PostgreSQL 16, Redis, Mailpit |
| **Preview** | Cada pull request | Vercel Preview + Supabase branch o BD efímera |
| **Staging** | Validación previa | Vercel + Supabase staging + worker en Fly.io |
| **Producción** | Grupo real | Vercel Pro/Hobby, Supabase Pro, Upstash, R2, Fly.io/Railway |

**Producción recomendada:**

- **Web/API:** Vercel (Next.js y funciones serverless) o Fly.io si se prefiere un contenedor persistente.
- **Worker:** Fly.io/Railway con un proceso BullMQ dedicado; no ejecutar jobs pesados en serverless.
- **Base de datos:** Supabase PostgreSQL con PITR, backups diarios y réplica de lectura opcional.
- **Redis:** Upstash (pago por uso), con persistencia y alertas de memoria.
- **Almacenamiento:** Cloudflare R2 con lifecycle para imágenes antiguas.
- **Dominio/TLS:** Cloudflare + Vercel; HSTS y DNSSEC.
- **Email:** Resend con dominio verificado (SPF, DKIM, DMARC).

### 5.2 CI/CD

```text
Pull Request
  ├─ pnpm lint
  ├─ pnpm typecheck
  ├─ pnpm test (unitarios)
  ├─ pnpm test:e2e (Playwright, smoke)
  ├─ drizzle-kit check (migraciones)
  └─ deploy preview + migración en BD efímera

Merge a main
  ├─ build
  ├─ migración staging
  ├─ smoke tests
  ├─ aprobación manual
  └─ deploy producción + migración producción + tag
```

**Reglas:**

- Migraciones **forward-only** y revisadas en PR; nunca `DROP` destructivo sin plan de datos.
- Backup automático antes de migrar producción.
- Feature flags para activar módulos (por ejemplo, infografías o Telegram) sin redeploy.
- Rollback de aplicación por redeploy de la versión anterior; rollback de datos solo con migración compensatoria.
- Secretos en Vercel/Fly/Supabase; `drizzle-kit` y CI usan variables de entorno, nunca `.env` commiteado.

### 5.3 Observabilidad y operación

- **Sentry:** errores de frontend, API y worker con release y trazas.
- **Axiom/Datadog:** logs estructurados JSON con `request_id`, `pool_id`, `match_id`, `job_id`.
- **Métricas clave:** jobs fallidos, latencia de sync, tiempo de liquidación, outbox pendiente, pagos sin confirmar.
- **Alertas:**
  - Sin sync correcta en 30 min durante ventana de partido.
  - Partido `finished` sin liquidar en 10 min.
  - Outbox con más de 10 fallos.
  - Error 5xx > 1 % en 5 min.
  - Base de datos al 80 % de disco.
- **Runbooks:** caída de API deportiva, resultados incorrectos, pago duplicado, pérdida de push, migración fallida.
- **Backups:** PITR 7 días en MVP; prueba de restauración trimestral.
- **Soporte:** canal de Telegram con el admin; botón "Reportar problema" en la app.

### 5.4 Plan de implementación (5-6 semanas, 1 full-stack + apoyo puntual de diseño)

#### Fase 0 — Descubrimiento y base legal (2-3 días)

- Cerrar reglas con el grupo: cuota, reparto, desempate, Bola de Oro.
- Redactar términos, privacidad y aviso de porra privada.
- Elegir proveedor deportivo y verificar cobertura de LaLiga/Sevilla/Betis.
- Crear dominio, cuentas y proyectos (Vercel, Supabase, Upstash, R2).
- **Entregable:** decision log + checklist legal + entorno base.

#### Fase 1 — Fundación (semana 1)

- Monorepo, lint, TypeScript estricto, CI.
- Esquema Drizzle + migraciones + seeds (LaLiga, Sevilla, Betis, jornadas de prueba).
- Auth magic link, perfil, creación/unirse a porra.
- Layout PWA mobile-first, navegación inferior, modo oscuro.
- **Entregable:** un usuario puede registrarse, crear una porra y verla vacía.
- **Demo:** flujo de onboarding completo en staging.

#### Fase 2 — Calendario y sincronización (semana 2)

- Adaptador Football-Data.org + mapeo de equipos.
- Jobs de fixtures, live y post-match con reintentos.
- Panel de admin de partidos y sincronización manual.
- Gestión de reschedules y cancelaciones.
- **Entregable:** jornada real cargada y actualizada sin intervención.
- **Demo:** partido de prueba que pasa de `scheduled` a `finished` y actualiza marcador.

#### Fase 3 — Pronósticos y puntuación (semana 3)

- UI de pronósticos con steppers, autosave y borrador offline.
- Endpoints y trigger de cierre T-15.
- Bola de Oro con límite y validaciones.
- Motor de puntuación, standings generales y por jornada.
- Infografía básica y vista de clasificación.
- **Entregable:** una jornada completa se pronostica, cierra, liquida y muestra tabla.
- **Demo:** simulación de jornada con 10 usuarios y verificación manual del cálculo.

#### Fase 4 — Dinero, notificaciones y compartir (semana 4)

- Dashboard de saldos, payment requests, confirmación en 1 clic y ledger.
- Vista de bote y registro de payouts.
- Recordatorios push/Telegram, outbox y preferencias.
- Infografía final con Rey de la Jornada y cache en R2.
- Web Share API y enlace `wa.me`.
- **Entregable:** el admin cobra y confirma; el grupo recibe recordatorios y tarjeta final.
- **Demo:** flujo completo de una jornada con pago y difusión.

#### Fase 5 — Beta, hardening y lanzamiento (semana 5)

- Beta cerrada con el grupo real durante 1-2 jornadas.
- Corrección de bugs, ajustes de copy y usabilidad.
- Pruebas de seguridad (OWASP básico), rate limiting y RLS.
- Pruebas de carga ligera (100 usuarios, 20 req/s).
- Runbooks, backups, alertas y soporte.
- **Entregable:** lanzamiento controlado con el grupo.
- **Criterio de salida:** 0 bugs críticos, cálculos validados, pagos conciliados, infografía correcta.

#### Fase 6 — Estabilización (semana 6, opcional)

- Analítica de adopción, ajustes de notificaciones.
- Conciliación CSV de Bizum.
- Medallas y rachas.
- Preparación de la siguiente temporada / ampliación a toda LaLiga.

### 5.5 Backlog priorizado (MoSCoW)

**Must have:**

- Auth, porra, miembros, invitación.
- Sync de calendario y resultados.
- Pronósticos + cierre server-side.
- Puntuación, desempates, standings.
- Dashboard de pagos + confirmación 1 clic.
- Infografía PNG.
- Push/Telegram recordatorios.
- Auditoría y backups.

**Should have:**

- Bola de Oro.
- Rey de la Jornada y rachas.
- Conciliación CSV.
- Preferencias de notificación.
- Recalculo manual y forzado.

**Could have:**

- WhatsApp Cloud API.
- Múltiples porras por usuario con ranking cruzado.
- Ampliación a toda LaLiga.
- Historial de temporadas y Hall of Fame.

**Won't have (MVP):**

- Pagos integrados, custodia, wallets.
- Odds, apuestas en vivo, cash-out.
- App nativa.
- Chat.
- KYC/PSP.

### 5.6 Criterios de aceptación clave

1. **Cierre:** un `PUT` a T-14:59 devuelve 409; a T-15:01 devuelve 200. Verificado con reloj controlado y directamente contra la BD.
2. **Puntuación:** exacto = 3, signo = 1, fallo = 0; con Bola de Oro = 6/2/0. Test unitario y de integración.
3. **Idempotencia:** ejecutar `settle-match` dos veces no duplica `prediction_scores` ni cambia la clasificación.
4. **Desempate:** dos jugadores con los mismos puntos y exactos quedan ordenados por `tiebreak_at`; el orden es estable.
5. **Pago:** confirmar una solicitud crea exactamente una transacción; repetir devuelve 409 y no altera el bote.
6. **Bote:** `v_pool_balance.balance_cents` coincide con la suma de créditos menos débitos confirmados del ledger; `payouts_cents` refleja solo premios pagados.
7. **Infografía:** se genera en < 3 s, se cachea y refleja la clasificación tras el recálculo.
8. **Notificación:** no se envía dos veces el mismo recordatorio; respeta horas de silencio.
9. **Reschedule:** al cambiar el kickoff, el cierre se recalcula y los pronósticos existentes se conservan.
10. **Cancelación:** un partido cancelado no otorga puntos y devuelve la Bola de Oro.

### 5.7 Pruebas

- **Unitarias:** motor de puntuación, desempates, cálculo de bote, formateo de fechas, generación de concepto.
- **Integración:** triggers de cierre, joker, confirmación de pago, idempotencia de jobs.
- **E2E (Playwright):** onboarding → pronóstico → cierre → liquidación → infografía → pago.
- **Contrato:** OpenAPI + Zod; pruebas contra respuestas reales del proveedor en staging.
- **Regresión visual:** snapshot de la infografía con datos fijos.
- **Seguridad:** autorización por rol, IDOR, rate limit, inyección, XSS, CSRF.
- **Carga:** 100 usuarios concurrentes en la hora previa al cierre (objetivo: p95 < 500 ms).

### 5.8 Riesgos y mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Límite o caída del proveedor deportivo | Media | Alto | Adaptador doble, caché, reintentos, alerta y edición manual auditada |
| Resultado incorrecto o corregido | Media | Medio | Recálculo forzado, auditoría y ventana de corrección |
| Zona horaria mal aplicada | Media | Alto | Todo en UTC, tests de cambio de hora, render en Europe/Madrid |
| Abandono por fricción de login | Media | Alto | Magic link, Google, sesión persistente, enlace directo a jornada |
| WhatsApp limita el envío automático | Alta | Medio | Telegram + push en MVP; WhatsApp solo compartir manual |
| Confusión legal sobre dinero | Media | Alto | Sin custodia, sin rake, términos claros, asesoría antes de escalar |
| Admin no confirma pagos | Media | Medio | Recordatorios al admin, conciliación CSV, confirmación en lote |
| Duplicidad de puntos/pagos | Baja | Alto | Idempotencia, constraints únicos, jobs con advisory lock |
| Pérdida de datos | Baja | Alto | PITR, backups, migraciones probadas, restauración trimestral |
| Cambio de reglas a mitad de temporada | Baja | Medio | `rules_locked_at`, versionado y comunicación |

### 5.9 Checklist de lanzamiento

- [ ] Reglas de la porra y reparto del bote aprobados por el grupo.
- [ ] Términos, privacidad y consentimiento de mayores de edad publicados.
- [ ] Cuenta de organizador y teléfono Bizum configurados.
- [ ] Competición, temporada, equipos y jornadas sembrados.
- [ ] Sincronización verificada con un partido real.
- [ ] Cierre T-15 probado en producción con reloj real.
- [ ] Cálculo validado contra Excel del organizador en una jornada de prueba.
- [ ] Infografía revisada en Android e iOS.
- [ ] Push y Telegram probados en dispositivos reales.
- [ ] Backups y alertas activos.
- [ ] Runbook de incidencias compartido con el admin.
- [ ] Grupo invitado con mensaje claro y enlace de acceso.

### 5.10 Roadmap post-MVP

1. **WhatsApp Cloud API** con plantillas aprobadas para resúmenes y recordatorios.
2. **Conciliación bancaria CSV** y detección de pagos por concepto.
3. **Ampliación a toda LaLiga** y múltiples competiciones por porra.
4. **Medallas y logros** persistentes, Hall of Fame y estadísticas históricas.
5. **Modo público/liga entre grupos** con ranking agregado.
6. **Pagos PSD2/PSP** solo si el marco legal y el volumen lo justifican.
7. **App nativa** si la PWA se queda corta en push o instalación.

---

### Anexo A — Glosario

- **Porra:** grupo privado de pronósticos con reglas y bote propios.
- **Jornada:** conjunto de partidos de una ronda de la competición.
- **Bola de Oro:** multiplicador x2 aplicable a un partido, limitado por temporada.
- **Rey de la Jornada:** jugador con más puntos en una jornada.
- **Bote:** suma de cuotas confirmadas menos pagos realizados; no es un saldo custodiado por la app.
- **Ledger:** registro inmutable de transacciones económicas.
- **T-15:** cierre de pronósticos 15 minutos antes del kickoff.

### Anexo B — Decisiones abiertas a validar con el grupo

1. ¿El desempate final premia el primer pronóstico de la temporada o el último de la jornada?
2. ¿La Bola de Oro se puede cambiar hasta el cierre o se confirma al elegirla?
3. ¿El bote se reparte por jornadas, al final de temporada o mixto?
4. ¿Se permite pronosticar solo uno de los dos equipos o se exige la jornada completa?
5. ¿El admin quiere Telegram, push o ambos?
6. ¿La cuota es única por temporada o por jornada?

Estas decisiones deben cerrarse en la Fase 0 y reflejarse en las reglas publicadas antes del primer pronóstico.






