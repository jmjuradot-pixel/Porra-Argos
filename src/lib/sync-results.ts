import { getFixturesData, getActiveRoundNumber } from "./fixtures";
import { isFixtureFinished } from "./football-data";
import { getRoundResult, saveRoundResult } from "./results";
import { getSelectedSecondMatchId, getSelectedThirdMatch, getTicketsForRound } from "./shared-predictions";
import { isSupabaseEnabled } from "./supabase";
import type { Fixture, ThirdPick } from "./types";

const THIRD_MATCH_PRIORITY = [
  "RMA",
  "BAR",
  "ATM",
  "ATH",
  "RSO",
  "VIL",
  "VAL",
  "CEL",
  "ESP",
  "GET",
  "OSA",
  "RAC",
  "DEP",
  "ELC",
  "ALA",
  "LEV",
  "MCF",
  "MLL",
  "GIR",
];

function pickFromScore(fixture: Fixture): ThirdPick | null {
  if (fixture.score.home === null || fixture.score.away === null) {
    return null;
  }

  if (fixture.score.home > fixture.score.away) {
    return "1";
  }

  if (fixture.score.home < fixture.score.away) {
    return "2";
  }

  return "X";
}

function findMainFixture(roundMatches: Fixture[], tla: "SEV" | "BET"): Fixture | null {
  return (
    roundMatches.find(
      (match) =>
        isFixtureFinished(match) && (match.home.tla === tla || match.away.tla === tla)
    ) ?? null
  );
}

function defaultThirdFixture(roundMatches: Fixture[]): Fixture | null {
  const extras = roundMatches.filter(
    (match) => !isMainFixture(match) && isFixtureFinished(match)
  );

  for (const tla of THIRD_MATCH_PRIORITY) {
    const found = extras.find((match) => match.home.tla === tla || match.away.tla === tla);
    if (found) {
      return found;
    }
  }

  return extras[0] ?? null;
}

function isMainFixture(fixture: Fixture): boolean {
  return fixture.home.tla === "SEV" || fixture.away.tla === "SEV" ||
    fixture.home.tla === "BET" || fixture.away.tla === "BET";
}

export type ImportSummary = {
  checked: number;
  updated: number;
};

/**
 * Importa a `results` los resultados ya terminados en football-data.org para
 * las jornadas en las que haya boletos. Lo ejecuta un administrador (RLS)
 * al entrar o desde el botón "Sincronizar LaLiga"; el cambio se propaga a
 * todos los dispositivos por Realtime y recalcula la puntuación al instante.
 */
export async function importFinishedResults(): Promise<ImportSummary> {
  if (!isSupabaseEnabled()) {
    return { checked: 0, updated: 0 };
  }

  const fixtures = getFixturesData();
  const byMatchday = new Map<number, Fixture[]>();

  for (const fixture of fixtures.matches) {
    const list = byMatchday.get(fixture.matchday) ?? [];
    list.push(fixture);
    byMatchday.set(fixture.matchday, list);
  }

  const activeRound = getActiveRoundNumber();
  let checked = 0;
  let updated = 0;

  for (const [round, roundMatches] of byMatchday) {
    // No creamos resultados de jornadas sin boletos: inflarían el bote.
    if (getTicketsForRound(round).length === 0) {
      continue;
    }

    const sevilla = findMainFixture(roundMatches, "SEV");
    let betis = findMainFixture(roundMatches, "BET");

    // En jornada de Derbi (Sevilla vs Betis), `betis` apunta al 2º partido elegido
    if (sevilla && betis && sevilla.id === betis.id) {
      const secondId = round === activeRound ? getSelectedSecondMatchId(round) : null;
      const extras = roundMatches.filter((m) => !isMainFixture(m) && isFixtureFinished(m));
      const existing = getRoundResult(round);
      const thirdId =
        existing?.thirdMatchId ||
        (round === activeRound ? getSelectedThirdMatch().id : "") ||
        defaultThirdFixture(roundMatches)?.id;
      betis =
        (secondId ? extras.find((m) => m.id === secondId) : undefined) ??
        extras.find((m) => m.id !== thirdId) ??
        null;
    }

    if (!sevilla || !betis) {
      continue;
    }

    const existing = getRoundResult(round);
    const preferredId =
      existing?.thirdMatchId ||
      (round === activeRound ? getSelectedThirdMatch().id : "") ||
      defaultThirdFixture(roundMatches)?.id;
    const third =
      roundMatches.find((match) => match.id === preferredId && isFixtureFinished(match)) ??
      defaultThirdFixture(roundMatches);
    const thirdPick = third ? pickFromScore(third) : null;

    if (!thirdPick || !third) {
      continue;
    }

    checked += 1;

    const next = {
      roundNumber: round,
      sevilla: { home: sevilla.score.home as number, away: sevilla.score.away as number },
      betis: { home: betis.score.home as number, away: betis.score.away as number },
      thirdMatchId: third.id,
      thirdPick,
      updatedAt: existing?.updatedAt ?? null,
    };

    const unchanged =
      existing &&
      existing.sevilla?.home === next.sevilla.home &&
      existing.sevilla?.away === next.sevilla.away &&
      existing.betis?.home === next.betis.home &&
      existing.betis?.away === next.betis.away &&
      existing.thirdPick === next.thirdPick;

    if (unchanged) {
      continue;
    }

    await saveRoundResult(next);
    updated += 1;
  }

  return { checked, updated };
}
