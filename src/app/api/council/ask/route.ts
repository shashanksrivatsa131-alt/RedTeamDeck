import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { conveneCouncil, councilAllowed, type CouncilMode } from "@/lib/council";

/**
 * Convene the Model Council — one question, a parallel panel of frontier-model
 * personas, and a chairman synthesis. Modes: council (3 seats) / roundtable
 * (5 seats) / duel (2 adversarial seats). Per-user throttle; XP awarded
 * idempotently per session.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();

  const gate = councilAllowed(user.id);
  if (!gate.allowed) {
    return NextResponse.json(
      { ok: false, reason: `The council is still in session — try again in ${gate.waitSeconds}s.`, seats: [], chair: { ok: false, content: "" }, sources: [] },
      { status: 200 }
    );
  }

  let body: { question?: string; mode?: string; duelPair?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const mode: CouncilMode =
    body.mode === "roundtable" || body.mode === "duel" ? body.mode : "council";

  const result = await conveneCouncil(
    user.id,
    body.question ?? "",
    mode,
    typeof body.duelPair === "number" ? body.duelPair : undefined
  );
  return NextResponse.json(result, { status: 200 });
}
