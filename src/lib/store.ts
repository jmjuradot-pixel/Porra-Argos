import { hydrateConfig } from "./config";
import { hydratePayments } from "./payments";
import { hydrateResults } from "./results";
import { hydrateRoundControl } from "./round-control";
import { hydrateTickets, hydrateThirdMatch } from "./shared-predictions";
import { getSupabase, isSupabaseEnabled } from "./supabase";

export const STORE_EVENT = "porra-argos:store-change";

let initPromise: Promise<void> | null = null;
let refreshing = false;
let subscribed = false;

async function loadAll(): Promise<void> {
  await Promise.allSettled([
    hydrateConfig(),
    hydrateTickets(),
    hydrateResults(),
    hydrateThirdMatch(),
    hydrateRoundControl(),
    hydratePayments(),
  ]);
}

function subscribeRefresh() {
  if (subscribed || typeof window === "undefined") {
    return;
  }

  subscribed = true;

  const refresh = () => {
    if (refreshing) {
      return;
    }

    refreshing = true;
    void loadAll().finally(() => {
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
    subscribeRefresh();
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
