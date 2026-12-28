import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const API_URL = "https://api.football-data.org/v4/competitions/PD/matches";
const FINISHED_STATUSES = new Set(["FINISHED", "AWARDED"]);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

function isFinished(match) {
  return (
    FINISHED_STATUSES.has(match.status) &&
    Number.isFinite(match.score.home) &&
    Number.isFinite(match.score.away)
  );
}

async function main() {
  const args = process.argv.slice(2);
  const outFlag = args.indexOf("--out");
  const outputPath =
    outFlag >= 0 && args[outFlag + 1]
      ? path.resolve(args[outFlag + 1])
      : path.join(root, "src", "data", "fixtures-live.json");

  const apiKey = process.env.FOOTBALL_DATA_API_KEY;

  if (!apiKey) {
    fail("Falta FOOTBALL_DATA_API_KEY. Configúrala en .env.local o en el entorno.");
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
  const matches = (Array.isArray(payload.matches) ? payload.matches : [])
    .map(cleanMatch)
    .filter((match) => match.home && match.away && Number.isInteger(match.matchday))
    .sort(
      (left, right) =>
        left.matchday - right.matchday ||
        new Date(left.utcDate).getTime() - new Date(right.utcDate).getTime()
    );

  if (!matches.length) {
    fail(`No hay partidos para la temporada ${season}.`);
  }

  const byMatchday = new Map();

  for (const match of matches) {
    const round = byMatchday.get(match.matchday) ?? [];
    round.push(match);
    byMatchday.set(match.matchday, round);
  }

  const matchdays = [...byMatchday.keys()].sort((left, right) => left - right);
  const activeRound =
    matchdays.find((matchday) => (byMatchday.get(matchday) ?? []).some((match) => !isFinished(match))) ??
    matchdays[matchdays.length - 1];

  const nextData = {
    source: "football-data.org",
    competition: { code: "PD", name: "LaLiga" },
    season: Number(season),
    activeRound,
    updatedAt: new Date().toISOString(),
    matches,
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
    console.log(`[sync-fixtures] Temporada ${season} sin cambios (jornada activa ${activeRound}).`);
    return;
  }

  await writeFile(outputPath, `${JSON.stringify(nextData, null, 2)}\n`, "utf8");
  console.log(
    `[sync-fixtures] ${matches.length} partidos de ${matchdays.length} jornadas sincronizados en ${path.relative(root, outputPath)} (activa: ${activeRound}).`
  );
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
