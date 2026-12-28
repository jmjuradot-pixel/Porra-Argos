import { NextResponse } from "next/server";
import seedFixtures from "@/data/fixtures.json";
import { fetchSeasonData } from "@/lib/football-data";
import type { FixturesData } from "@/lib/types";

export const revalidate = 900;

export async function GET() {
  if (!process.env.FOOTBALL_DATA_API_KEY) {
    return NextResponse.json(seedFixtures as FixturesData, {
      headers: {
        "Cache-Control": "public, s-maxage=300",
        "X-Fixtures-Source": "seed",
      },
    });
  }

  try {
    const data = await fetchSeasonData();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
        "X-Fixtures-Source": "football-data.org",
      },
    });
  } catch (error) {
    console.warn("[fixtures] Fallback al calendario semilla:", error);
    return NextResponse.json(seedFixtures as FixturesData, {
      headers: {
        "Cache-Control": "public, s-maxage=300",
        "X-Fixtures-Source": "seed",
      },
    });
  }
}
