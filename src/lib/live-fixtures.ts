import { hydrateFixtures } from "./fixtures";
import { isSupabaseEnabled } from "./supabase";
import type { FixturesData } from "./types";

function isFixturesData(value: unknown): value is FixturesData {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<FixturesData>;
  return (
    typeof data.activeRound === "number" &&
    Array.isArray(data.matches) &&
    data.matches.length > 0 &&
    typeof data.source === "string"
  );
}

/**
 * Trae el calendario real de LaLiga desde /api/fixtures y refresca la jornada
 * activa en memoria. Solo se usa con Supabase activo: el modo demo/smoke sigue
 * anclado al fichero semilla.
 */
export async function syncLiveFixtures(): Promise<boolean> {
  if (!isSupabaseEnabled()) {
    return false;
  }

  try {
    const response = await fetch("/api/fixtures", { cache: "no-store" });

    if (!response.ok) {
      return false;
    }

    const payload: unknown = await response.json();

    if (!isFixturesData(payload)) {
      return false;
    }

    return hydrateFixtures(payload);
  } catch (error) {
    console.warn("[fixtures] No se pudo sincronizar el calendario:", error);
    return false;
  }
}
