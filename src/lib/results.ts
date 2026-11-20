import { getSupabase, isSupabaseEnabled } from "./supabase";
import type { RoundResult, ThirdPick } from "./types";

export const RESULTS_EVENT = "porra-argos:results-change";

const RESULTS_KEY = "porra-argos:results";

export type ResultsMap = Record<string, RoundResult>;

type ResultsRow = {
  round_number: number;
  sevilla_home: number | null;
  sevilla_away: number | null;
  betis_home: number | null;
  betis_away: number | null;
  third_match_id: string | null;
  third_pick: ThirdPick | null;
  updated_at: string | null;
};

/* -------------------------------------------------------------------------- */
/*                        Modo Supabase (caché en memoria)                    */
/* -------------------------------------------------------------------------- */

let cache: ResultsMap | null = null;

function rowToResult(row: ResultsRow): RoundResult {
  return {
    roundNumber: row.round_number,
    sevilla:
      row.sevilla_home !== null && row.sevilla_away !== null
        ? { home: row.sevilla_home, away: row.sevilla_away }
        : null,
    betis:
      row.betis_home !== null && row.betis_away !== null
        ? { home: row.betis_home, away: row.betis_away }
        : null,
    thirdMatchId: row.third_match_id ?? "",
    thirdPick: row.third_pick ?? null,
    updatedAt: row.updated_at,
  };
}

function resultToRow(result: RoundResult): ResultsRow {
  return {
    round_number: result.roundNumber,
    sevilla_home: result.sevilla?.home ?? null,
    sevilla_away: result.sevilla?.away ?? null,
    betis_home: result.betis?.home ?? null,
    betis_away: result.betis?.away ?? null,
    third_match_id: result.thirdMatchId || null,
    third_pick: result.thirdPick,
    updated_at: result.updatedAt,
  };
}

export async function hydrateResults(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  const { data, error } = await supabase.from("results").select("*");

  if (error) {
    console.warn("[supabase] No se pudieron cargar los resultados:", error.message);
    return;
  }

  cache = Object.fromEntries(
    ((data ?? []) as ResultsRow[]).map((row) => [String(row.round_number), rowToResult(row)])
  );
  window.dispatchEvent(new Event(RESULTS_EVENT));
}

/* -------------------------------------------------------------------------- */
/*                              Modo local (demo)                             */
/* -------------------------------------------------------------------------- */

function isScore(value: unknown): value is { home: number; away: number } {
  if (!value || typeof value !== "object") {
    return false;
  }

  const score = value as { home?: unknown; away?: unknown };
  return Number.isFinite(score.home) && Number.isFinite(score.away);
}

function isThirdPick(value: unknown): value is ThirdPick {
  return value === "1" || value === "X" || value === "2";
}

function normalizeResult(value: unknown): RoundResult | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const result = value as Partial<RoundResult>;
  const roundNumber = Number(result.roundNumber);

  if (!Number.isFinite(roundNumber) || roundNumber <= 0) {
    return null;
  }

  return {
    roundNumber,
    sevilla: isScore(result.sevilla) ? result.sevilla : null,
    betis: isScore(result.betis) ? result.betis : null,
    thirdMatchId: typeof result.thirdMatchId === "string" ? result.thirdMatchId : "",
    thirdPick: isThirdPick(result.thirdPick) ? result.thirdPick : null,
    updatedAt: typeof result.updatedAt === "string" ? result.updatedAt : null,
  };
}

function readLocalResults(): ResultsMap {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(RESULTS_KEY) ?? "{}");

    if (!parsed || typeof parsed !== "object") {
      return {};
    }

    const entries = Object.entries(parsed as Record<string, unknown>)
      .map(([key, value]) => [key, normalizeResult(value)] as const)
      .filter((entry): entry is [string, RoundResult] => entry[1] !== null);

    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

/* -------------------------------------------------------------------------- */
/*                                 API común                                  */
/* -------------------------------------------------------------------------- */

export function getResults(): ResultsMap {
  if (isSupabaseEnabled()) {
    return cache ?? {};
  }

  return readLocalResults();
}

export function getRoundResult(round: number): RoundResult | null {
  return getResults()[String(round)] ?? null;
}

export function isResultComplete(result: RoundResult | null): boolean {
  return Boolean(result && result.sevilla && result.betis && result.thirdPick);
}

export async function saveRoundResult(result: RoundResult): Promise<RoundResult> {
  const stored: RoundResult = {
    ...result,
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase.from("results").upsert(resultToRow(stored));

    if (error) {
      throw new Error(error.message);
    }

    cache = { ...(cache ?? {}), [String(stored.roundNumber)]: stored };
    window.dispatchEvent(new Event(RESULTS_EVENT));
    return stored;
  }

  const next = { ...readLocalResults(), [String(stored.roundNumber)]: stored };
  window.localStorage.setItem(RESULTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(RESULTS_EVENT));
  return stored;
}

export async function clearRoundResult(round: number): Promise<void> {
  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase.from("results").delete().eq("round_number", round);

    if (error) {
      throw new Error(error.message);
    }

    const next = { ...(cache ?? {}) };
    delete next[String(round)];
    cache = next;
    window.dispatchEvent(new Event(RESULTS_EVENT));
    return;
  }

  const next = { ...readLocalResults() };
  delete next[String(round)];
  window.localStorage.setItem(RESULTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(RESULTS_EVENT));
}
