import { NextResponse } from "next/server";

/** Endpoint público de estado para monitores externos; nunca expone valores de secretos. */
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      checks: {
        supabaseConfigured: Boolean(
          process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
        ),
        footballDataConfigured: Boolean(process.env.FOOTBALL_DATA_API_KEY),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
