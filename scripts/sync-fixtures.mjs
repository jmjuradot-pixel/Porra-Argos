import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API_URL = "https://api.football-data.org/v4/competitions/PD/matches";
const FINISHED_STATUSES = new Set(["FINISHED", "AWARDED"]);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = path.join(root, "src", "data", "fixtures.json");

function fail(message) {
  console.error(`[sync-fixtures] ${message}`);
  process.exit(1);
}

function cleanTeam(team) {
  if (!team) {
    return null;
  }

  return {
    id: team.id ?? null,
    name: team.name ?? team.shortName ?? "Por confirmar",
    shortName: team.shortName ?? team.name ?? "Por confirmar",
    tla: team.tla ?? "",
    crest: team.crest ?? null,
  };
}

function cleanMatch(match) {
  return {
    id: String(match.id),
    matchday: match.matchday,
    utcDate: match.utcDate,
    status: match.status ?? "SCHEDULED",
    home: cleanTeam(match.homeTeam),
    away: cleanTeam(match.awayTeam),
    score: {
      home: match.score?.fullTime?.home ?? null,
      away: match.score?.fullTime?.away ?? null,
    },
    venue: match.venue ?? null,
  };
}

function isRoundFinished(matches) {
  return matches.every((match) => FINISHED_STATUSES.has(match.status));
}

async function main() {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;

  if (!apiKey) {
    fail("Falta FOOTBALL_DATA_API_KEY. Configúrala como secreto de GitHub o variable local.");
  }

  const now = new Date();
  const currentSeasonStart = now.getUTCMonth() < 6 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
  const season = process.env.FOOTBALL_DATA_SEASON || String(currentSeasonStart);
  const url = `${API_URL}?season=${encodeURIComponent(season)}`;
  const response = await fetch(url, {
    headers: {
      "X-Auth-Token": apiKey,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const body = await response.text();
    fail(`La API respondió ${response.status}: ${body.slice(0, 300)}`);
  }

  const payload = await response.json();
  const matches = Array.isArray(payload.matches)
    ? payload.matches.filter((match) => cleanTeam(match.homeTeam) && cleanTeam(match.awayTeam))
    : [];

  if (!matches.length) {
    fail(`No hay partidos para la temporada ${season}.`);
  }

  const byMatchday = new Map();

  for (const match of matches) {
    if (!Number.isInteger(match.matchday)) {
      continue;
    }

    const round = byMatchday.get(match.matchday) ?? [];
    round.push(match);
    byMatchday.set(match.matchday, round);
  }

  const matchdays = [...byMatchday.keys()].sort((left, right) => left - right);
  const activeRound =
    matchdays.find((matchday) => !isRoundFinished(byMatchday.get(matchday))) ??
    matchdays[matchdays.length - 1];
  const activeMatches = byMatchday.get(activeRound) ?? [];

  const nextData = {
    source: "football-data.org",
    competition: {
      code: "PD",
      name: "LaLiga",
    },
    season: Number(season),
    activeRound,
    updatedAt: new Date().toISOString(),
    matches: activeMatches
      .map(cleanMatch)
      .sort((left, right) => new Date(left.utcDate).getTime() - new Date(right.utcDate).getTime()),
  };

  let previousData = null;

  try {
    previousData = JSON.parse(await readFile(outputPath, "utf8"));
  } catch {
    previousData = null;
  }

  if (
    previousData?.activeRound === nextData.activeRound &&
    JSON.stringify(previousData.matches) === JSON.stringify(nextData.matches)
  ) {
    console.log(`[sync-fixtures] Jornada ${activeRound} sin cambios.`);
    return;
  }

  await writeFile(outputPath, `${JSON.stringify(nextData, null, 2)}\n`, "utf8");
  console.log(
    `[sync-fixtures] Jornada ${activeRound}: ${nextData.matches.length} partidos sincronizados.`
  );
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
