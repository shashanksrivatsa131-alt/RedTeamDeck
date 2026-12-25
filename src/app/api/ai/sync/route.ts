import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { intelSync, syncAllowed } from "@/lib/intel-ai";

/**
 * AI intel sync — the agent pulls the latest public breach / CVE / research
 * reports from the live internet and upserts them as IntelBulletin rows.
 * Global 30s throttle; requires an authenticated operator.
 */
export async function POST() {
  const user = await getCurrentUser();

  const gate = syncAllowed();
  if (!gate.allowed) {
    return NextResponse.json({
      ok: false,
      added: 0,
      total: 0,
      reason: `A sync just ran — try again in ${gate.waitSeconds}s.`,
    });
  }

  const result = await intelSync();
  return NextResponse.json(result, { status: 200 });
}
