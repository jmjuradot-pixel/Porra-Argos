import type { RoundResult, ThirdPick } from "./types";

export const RESULTS_EVENT = "porra-argos:results-change";

const RESULTS_KEY = "porra-argos:results";

export type ResultsMap = Record<string, RoundResult>;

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

export function getResults(): ResultsMap {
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

export function getRoundResult(round: number): RoundResult | null {
  return getResults()[String(round)] ?? null;
}

export function isResultComplete(result: RoundResult | null): boolean {
  return Boolean(result && result.sevilla && result.betis && result.thirdPick);
}

export function saveRoundResult(result: RoundResult): RoundResult {
  const stored: RoundResult = {
    ...result,
    updatedAt: new Date().toISOString(),
  };
  const next = { ...getResults(), [String(result.roundNumber)]: stored };
  window.localStorage.setItem(RESULTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(RESULTS_EVENT));
  return stored;
}

export function clearRoundResult(round: number) {
  const next = { ...getResults() };
  delete next[String(round)];
  window.localStorage.setItem(RESULTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(RESULTS_EVENT));
}
