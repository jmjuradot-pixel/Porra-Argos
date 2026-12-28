import { NextResponse } from "next/server";
import { fetchSeasonData } from "@/lib/football-data";

/**
 * Refresca la caché del calendario y resultados de LaLiga.
 * Vercel Cron llama a esta ruta periódicamente; el cliente lee /api/fixtures.
 */
export async function GET() {
  try {
    const data = await fetchSeasonData({ force: true });
    return NextResponse.json({
      ok: true,
      source: data.source,
      season: data.season,
      activeRound: data.activeRound,
      matches: data.matches.length,
      updatedAt: data.updatedAt,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[cron/fixtures]", message);
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
