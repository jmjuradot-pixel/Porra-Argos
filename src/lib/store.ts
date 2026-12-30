import type { SupabaseClient } from "@supabase/supabase-js";
import { getSession, refreshSession } from "./auth";
import { hydrateConfig } from "./config";
import { syncLiveFixtures } from "./live-fixtures";
import { hydratePayments } from "./payments";
import { hydrateProfiles } from "./roles";
import { hydrateResults } from "./results";
import { canAccessAdmin } from "./roles";
import { hydrateRoundControl } from "./round-control";
import { hydrateTickets, hydrateThirdMatch } from "./shared-predictions";
import { importFinishedResults } from "./sync-results";
import { getSupabase, isSupabaseEnabled } from "./supabase";

export const STORE_EVENT = "porra-argos:store-change";

const REALTIME_TABLES = [
  "tickets",
  "results",
  "round_control",
  "third_match_overrides",
  "config",
  "payments",
  "payment_notices",
  "profiles",
] as const;

const REFRESH_COOLDOWN_MS = 60_000;

let initPromise: Promise<void> | null = null;
let refreshing = false;
let lastLoadAt = 0;
let subscribed = false;
let realtimeSubscribed = false;

async function loadAll(): Promise<void> {
  lastLoadAt = Date.now();
  await Promise.all([
    syncLiveFixtures(),
    Promise.allSettled([
      hydrateConfig(),
      hydrateTickets(),
      hydrateResults(),
      hydrateThirdMatch(),
      hydrateRoundControl(),
      hydrateProfiles(),
      hydratePayments(),
    ]),
  ]);
}

async function syncFinishedResultsIfAdmin(): Promise<void> {
  if (canAccessAdmin(getSession())) {
    await importFinishedResults().catch((error) => {
      console.warn("[sync-results] No se pudieron importar los resultados:", error);
    });
  }
}

async function handleRealtimeChange(table: string): Promise<void> {
  switch (table) {
    case "tickets":
      return hydrateTickets();
    case "results":
      return hydrateResults();
    case "round_control":
      return hydrateRoundControl();
    case "third_match_overrides":
      return hydrateThirdMatch();
    case "config":
      return hydrateConfig();
    case "profiles":
      await Promise.allSettled([hydrateProfiles(), hydratePayments(), refreshSession()]);
      return;
    case "payments":
    case "payment_notices":
      return hydratePayments();
    default:
      return;
  }
}

function subscribeRefresh() {
  if (subscribed || typeof window === "undefined") {
    return;
  }

  subscribed = true;

  const refresh = () => {
    if (refreshing || Date.now() - lastLoadAt < REFRESH_COOLDOWN_MS) {
      return;
    }

    refreshing = true;
    void loadAll()
      .then(syncFinishedResultsIfAdmin)
      .finally(() => {
        refreshing = false;
      });
  };

  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      refresh();
    }
  });
}

function subscribeRealtime(supabase: SupabaseClient) {
  if (realtimeSubscribed) {
    return;
  }

  realtimeSubscribed = true;
  const channel = supabase.channel("porra-argos-data");

  for (const table of REALTIME_TABLES) {
    channel.on(
      "postgres_changes",
      { event: "*", schema: "public", table },
      (payload) => {
        void handleRealtimeChange(payload.table ?? table);
      }
    );
  }

  channel.subscribe();
}

/**
 * Carga los datos compartidos desde Supabase a la caché en memoria.
 *
 * En modo local no hace nada: los datos se leen directamente de `localStorage`.
 * Es idempotente: varias llamadas comparten la misma promesa.
 */
export async function initStore(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    await loadAll();
    await syncFinishedResultsIfAdmin();
    subscribeRefresh();
    subscribeRealtime(supabase);
    window.dispatchEvent(new Event(STORE_EVENT));
  })();

  return initPromise;
}

export async function refreshStore(): Promise<void> {
  if (!isSupabaseEnabled()) {
    return;
  }

  await loadAll();
  window.dispatchEvent(new Event(STORE_EVENT));
}

/**
 * Permite volver a cargar los datos al entrar un usuario distinto.
 */
export function resetStore(): void {
  initPromise = null;
  refreshing = false;
}
