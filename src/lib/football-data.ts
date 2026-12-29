import type { Fixture, FixtureTeam, FixturesData } from "./types";

const API_URL = "https://api.football-data.org/v4/competitions/PD/matches";
const FINISHED_STATUSES = new Set(["FINISHED", "AWARDED"]);
const REVALIDATE_SECONDS = 900;

type ApiTeam = {
  id?: number | null;
  name?: string | null;
  shortName?: string | null;
  tla?: string | null;
  crest?: string | null;
};

type ApiMatch = {
  id?: number | null;
  matchday?: number | null;
  utcDate?: string | null;
  status?: string | null;
  homeTeam?: ApiTeam | null;
  awayTeam?: ApiTeam | null;
  score?: {
    fullTime?: { home?: number | null; away?: number | null } | null;
  } | null;
  venue?: string | null;
};

type ApiResponse = {
  matches?: ApiMatch[];
};

function cleanTeam(team: ApiTeam | null | undefined): FixtureTeam | null {
  if (!team) {
    return null;
  }

  const name = team.name ?? team.shortName ?? "Por confirmar";

  return {
    id: team.id ?? null,
    name,
    shortName: team.shortName ?? name,
    tla: team.tla ?? "",
    crest: team.crest ?? null,
  };
}

function cleanMatch(match: ApiMatch): Fixture | null {
  const home = cleanTeam(match.homeTeam);
  const away = cleanTeam(match.awayTeam);

  if (
    !home ||
    !away ||
    typeof match.id !== "number" ||
    typeof match.matchday !== "number" ||
    typeof match.utcDate !== "string"
  ) {
    return null;
  }

  return {
    id: String(match.id),
    matchday: match.matchday,
    utcDate: match.utcDate,
    status: match.status ?? "SCHEDULED",
    home,
    away,
    score: {
      home: match.score?.fullTime?.home ?? null,
      away: match.score?.fullTime?.away ?? null,
    },
    venue: match.venue ?? null,
  };
}

export function currentFootballSeason(now = new Date()): number {
  return now.getUTCMonth() < 6 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
}

export function isFixtureFinished(fixture: Fixture): boolean {
  return (
    FINISHED_STATUSES.has(fixture.status) &&
    Number.isFinite(fixture.score.home) &&
    Number.isFinite(fixture.score.away)
  );
}

export function computeActiveRound(matches: Fixture[]): number {
  const byMatchday = new Map<number, Fixture[]>();

  for (const match of matches) {
    const round = byMatchday.get(match.matchday) ?? [];
    round.push(match);
    byMatchday.set(match.matchday, round);
  }

  const matchdays = [...byMatchday.keys()].sort((left, right) => left - right);
  const nextUnfinished = matchdays.find((matchday) =>
    (byMatchday.get(matchday) ?? []).some((match) => !isFixtureFinished(match))
  );

  return nextUnfinished ?? matchdays[matchdays.length - 1] ?? 1;
}

export function buildFixturesData(payload: ApiResponse, season: number): FixturesData | null {
  const matches = (payload.matches ?? [])
    .map(cleanMatch)
    .filter((match): match is Fixture => Boolean(match))
    .sort(
      (left, right) =>
        left.matchday - right.matchday ||
        new Date(left.utcDate).getTime() - new Date(right.utcDate).getTime()
    );

  if (!matches.length) {
    return null;
  }

  return {
    source: "football-data.org",
    competition: { code: "PD", name: "LaLiga" },
    season,
    activeRound: computeActiveRound(matches),
    updatedAt: new Date().toISOString(),
    matches,
  };
}

/**
 * Descarga la temporada completa de LaLiga (todas las jornadas y resultados).
 * En Next.js el fetch se cachea en el servidor durante 15 minutos para no
 * agotar el límite de peticiones del plan gratuito de football-data.org.
 */
export async function fetchSeasonData(options?: {
  apiKey?: string;
  season?: number | string;
  force?: boolean;
}): Promise<FixturesData> {
  const apiKey = options?.apiKey ?? process.env.FOOTBALL_DATA_API_KEY;

  if (!apiKey) {
    throw new Error("Falta FOOTBALL_DATA_API_KEY");
  }

  const season = options?.season || process.env.FOOTBALL_DATA_SEASON || currentFootballSeason();
  const url = `${API_URL}?season=${encodeURIComponent(String(season))}`;
  const response = await fetch(url, {
    headers: {
      "X-Auth-Token": apiKey,
      Accept: "application/json",
    },
    next: options?.force ? { revalidate: 0 } : { revalidate: REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`football-data.org respondió ${response.status}: ${body.slice(0, 200)}`);
  }

  const payload = (await response.json()) as ApiResponse;
  const data = buildFixturesData(payload, Number(season));

  if (!data) {
    throw new Error(`No hay partidos para la temporada ${season}`);
  }

  return data;
}
