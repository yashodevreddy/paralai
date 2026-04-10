import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/server";

/**
 * Liveness + dependency probe.
 *
 * Returns 200 only if the app can reach Supabase. Used by Vercel / uptime
 * monitors to distinguish app crashes from DB outages.
 */
export async function GET() {
  const startedAt = Date.now();
  try {
    const { error } = await supabase.from("documents").select("id").limit(1);
    if (error) throw error;
    return NextResponse.json({
      status: "ok",
      db: "ok",
      latencyMs: Date.now() - startedAt,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "degraded",
        db: "error",
        message: error instanceof Error ? error.message : "unknown",
      },
      { status: 503 }
    );
  }
}
