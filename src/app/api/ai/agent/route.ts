import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { agentChat, chatAllowed } from "@/lib/intel-ai";

/**
 * AI Intel Analyst chat — live internet search + LLM answer with sources.
 * Requires an authenticated operator; light per-user throttle.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();

  const gate = chatAllowed(user.id);
  if (!gate.allowed) {
    return NextResponse.json(
      { ok: false, reason: `Slow down — try again in ${gate.waitSeconds}s.`, answer: "", sources: [] },
      { status: 200 }
    );
  }

  let body: { question?: string; history?: { role: "user" | "assistant"; content: string }[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const result = await agentChat(body.question ?? "", Array.isArray(body.history) ? body.history : []);
  return NextResponse.json(result, { status: 200 });
}
