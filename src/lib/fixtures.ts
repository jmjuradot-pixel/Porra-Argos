import fixturesJson from "@/data/fixtures.json";
import overridesJson from "@/data/third-match-overrides.json";
import { getTeamStyle } from "./team-styles";
import type {
  ExtraMatch,
  Fixture,
  FixtureTeam,
  FixturesData,
  Match,
  MatchStatus,
  Round,
  Team,
} from "./types";

export const FIXTURES_EVENT = "porra-argos:fixtures-change";

let data: FixturesData = fixturesJson as FixturesData;
const overrides = overridesJson as Record<string, string>;

export function getFixturesData(): FixturesData {
  return data;
}

/**
 * Sustituye el calendario en memoria por el devuelto por /api/fixtures.
 * En modo local no se llama: el demo sigue usando el fichero semilla.
 */
export function hydrateFixtures(next: FixturesData): boolean {
  if (!next || !Array.isArray(next.matches) || !next.matches.length) {
    return false;
  }

  const changed =
    data.source !== next.source ||
    data.activeRound !== next.activeRound ||
    data.season !== next.season ||
    JSON.stringify(data.matches) !== JSON.stringify(next.matches);

  data = next;

  if (changed && typeof window !== "undefined") {
    window.dispatchEvent(new Event(FIXTURES_EVENT));
  }

  return changed;
}

const MAIN_TLAS = new Set(["SEV", "BET"]);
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

export const MAIN_SCORE_KEYS = {
  sevilla: "sevilla",
  betis: "betis",
} as const;

const fallbackThirdMatch: ExtraMatch = {
  id: "pending-third-match",
  competition: data.competition.name,
  home: {
    name: "Por confirmar",
    short: "Por confirmar",
    badgeLabel: "TBD",
    badgeClass: "bg-surface-bright",
  },
  away: {
    name: "Por confirmar",
    short: "Por confirmar",
    badgeLabel: "TBD",
    badgeClass: "bg-surface-bright",
  },
  kickoffLabel: "Pendiente",
  stadium: "Pendiente",
};

function toTeam(team: FixtureTeam): Team {
  const badgeLabel = (team.tla || team.shortName.slice(0, 3)).toUpperCase();

  return {
    name: team.name,
    short: team.shortName || team.name,
    badgeLabel,
    badgeClass: getTeamStyle(badgeLabel),
    crest: team.crest ?? null,
  };
}

function formatKickoff(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Madrid",
  })
    .format(new Date(value))
    .replace(/,/g, "")
    .replace(/\s+/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function toMatchStatus(status: string): MatchStatus {
  if (status === "IN_PLAY" || status === "PAUSED") {
    return "live";
  }

  if (status === "FINISHED" || status === "AWARDED") {
    return "finished";
  }

  if (status === "POSTPONED" || status === "SUSPENDED" || status === "CANCELED") {
    return "closed";
  }

  return "open";
}

function toMatch(fixture: Fixture, id: string): Match {
  return {
    id,
    fixtureId: fixture.id,
    home: toTeam(fixture.home),
    away: toTeam(fixture.away),
    kickoffAt: fixture.utcDate,
    kickoffLabel: formatKickoff(fixture.utcDate),
    stadium: fixture.venue ?? "Por confirmar",
    status: toMatchStatus(fixture.status),
    prediction: fixture.prediction ?? { home: 0, away: 0 },
  };
}

function toExtraMatch(fixture: Fixture): ExtraMatch {
  return {
    id: fixture.id,
    competition: data.competition.name,
    home: toTeam(fixture.home),
    away: toTeam(fixture.away),
    kickoffLabel: formatKickoff(fixture.utcDate),
    stadium: fixture.venue ?? "Por confirmar",
  };
}

function isMainFixture(fixture: Fixture) {
  return MAIN_TLAS.has(fixture.home.tla) || MAIN_TLAS.has(fixture.away.tla);
}

function activeFixtures() {
  const numbered = data.matches.filter((fixture) => fixture.matchday === data.activeRound);

  if (numbered.length) {
    return [...numbered].sort(
      (left, right) => new Date(left.utcDate).getTime() - new Date(right.utcDate).getTime()
    );
  }

  const latest = Math.max(...data.matches.map((fixture) => fixture.matchday));
  return data.matches
    .filter((fixture) => fixture.matchday === latest)
    .sort((left, right) => new Date(left.utcDate).getTime() - new Date(right.utcDate).getTime());
}

export function isDerbyRound(roundNumber?: number): boolean {
  const matches =
    typeof roundNumber === "number"
      ? data.matches.filter((fixture) => fixture.matchday === roundNumber)
      : activeFixtures();

  return matches.some((fixture) => {
    const hasSevilla = fixture.home.tla === "SEV" || fixture.away.tla === "SEV";
    const hasBetis = fixture.home.tla === "BET" || fixture.away.tla === "BET";
    return hasSevilla && hasBetis;
  });
}

export function getActiveRound(secondMatchId?: string | null): Round {
  const matches = new Map<string, Match>();
  let derbyRound = false;

  for (const fixture of activeFixtures()) {
    if (!isMainFixture(fixture)) {
      continue;
    }

    const hasSevilla = fixture.home.tla === "SEV" || fixture.away.tla === "SEV";
    const hasBetis = fixture.home.tla === "BET" || fixture.away.tla === "BET";

    if (hasSevilla) {
      matches.set(MAIN_SCORE_KEYS.sevilla, toMatch(fixture, MAIN_SCORE_KEYS.sevilla));
      if (hasBetis) {
        derbyRound = true;
      }
    }

    if (hasBetis && !hasSevilla) {
      matches.set(MAIN_SCORE_KEYS.betis, toMatch(fixture, MAIN_SCORE_KEYS.betis));
    }
  }

  // En jornada de Derbi (Sevilla vs Betis), el segundo partido de marcador exacto
  // se cubre con el partido extra elegido por el organizador (o el prioritario distinto del 3º).
  if (derbyRound && !matches.has(MAIN_SCORE_KEYS.betis)) {
    const thirdId = getDefaultThirdMatch().id;
    const extras = activeFixtures().filter((fixture) => !isMainFixture(fixture));
    const chosen =
      (secondMatchId ? extras.find((fixture) => fixture.id === secondMatchId) : undefined) ??
      (() => {
        const fallbackExtra = getDefaultSecondMatch(thirdId);
        return extras.find((fixture) => fixture.id === fallbackExtra.id);
      })() ??
      extras[0];

    if (chosen) {
      matches.set(MAIN_SCORE_KEYS.betis, toMatch(chosen, MAIN_SCORE_KEYS.betis));
    }
  }

  return {
    number: data.activeRound,
    competition: data.competition.name,
    matches: [MAIN_SCORE_KEYS.sevilla, MAIN_SCORE_KEYS.betis]
      .map((key) => matches.get(key))
      .filter((match): match is Match => Boolean(match)),
  };
}

export function getExtraMatches(): ExtraMatch[] {
  return activeFixtures()
    .filter((fixture) => !isMainFixture(fixture))
    .map(toExtraMatch);
}

export function getDefaultSecondMatch(excludeId?: string): ExtraMatch {
  const extras = getExtraMatches().filter((match) => match.id !== excludeId);

  if (!extras.length) {
    return getDefaultThirdMatch();
  }

  for (const tla of THIRD_MATCH_PRIORITY) {
    const prioritized = extras.find(
      (match) => match.home.badgeLabel === tla || match.away.badgeLabel === tla
    );

    if (prioritized) {
      return prioritized;
    }
  }

  return extras[0];
}

export function getDefaultThirdMatch(): ExtraMatch {
  const extras = getExtraMatches();

  if (!extras.length) {
    return fallbackThirdMatch;
  }

  const overrideId = overrides[String(data.activeRound)];
  const overridden = extras.find((match) => match.id === overrideId);

  if (overridden) {
    return overridden;
  }

  for (const tla of THIRD_MATCH_PRIORITY) {
    const prioritized = extras.find(
      (match) => match.home.badgeLabel === tla || match.away.badgeLabel === tla
    );

    if (prioritized) {
      return prioritized;
    }
  }

  return extras[0];
}

export function getActiveRoundNumber() {
  return data.activeRound;
}

export function formatSeasonLabel() {
  const season = data.season;
  return `${String(season).slice(-2)}/${String(season + 1).slice(-2)}`;
}

export function getRoundLockAt() {
  const fixtures = activeFixtures();
  const firstFixture = fixtures[0];

  if (!firstFixture) {
    return null;
  }

  return new Date(new Date(firstFixture.utcDate).getTime() - 60 * 60 * 1000).toISOString();
}

export function getClosingWeekday() {
  const fixtures = activeFixtures();
  const lastFixture = fixtures[fixtures.length - 1];

  if (!lastFixture) {
    return "domingo";
  }

  return new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    timeZone: "Europe/Madrid",
  }).format(new Date(lastFixture.utcDate));
}

export function hasConfiguredFixtures() {
  return data.matches.length > 0;
}
