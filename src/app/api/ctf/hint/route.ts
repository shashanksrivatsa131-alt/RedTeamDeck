import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/**
 * POST {slug, n} — reveal hint n (0-based) for a challenge, one at a time in
 * reveal order. Hints are public content (never contain the flag) and carry no
 * per-user server state; the client simply asks for the next index.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const slug = String(body?.slug ?? "");
  const n = Number(body?.n);
  if (!slug || !Number.isInteger(n) || n < 0) {
    return NextResponse.json({ error: "Missing challenge or hint index." }, { status: 400 });
  }

  const challenge = await prisma.ctfChallenge.findUnique({ where: { slug }, select: { hints: true } });
  if (!challenge) return NextResponse.json({ error: "Unknown challenge." }, { status: 404 });

  const hints = JSON.parse(challenge.hints) as string[];
  if (n >= hints.length) {
    return NextResponse.json({ error: "No hint at that index." }, { status: 400 });
  }

  return NextResponse.json({ hint: hints[n], unlocked: n + 1, total: hints.length });
}
