import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDailyState, dailyTick } from "@/lib/daily";

export const dynamic = "force-dynamic";

/**
 * GET /api/daily — today's objectives, progress, streak and 14-day history.
 * Self-healing: if an objective is complete but its bonus was never claimed
 * (e.g. the award hook raced), the tick runs inline — idempotent via ledger key.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  let state = await getDailyState(user.id);
  if (state.objectives.some((o) => o.done && !o.claimed)) {
    await dailyTick(user.id);
    state = await getDailyState(user.id);
  }
  return NextResponse.json(state);
}
