import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp, answerMatches } from "@/lib/xp";

/**
 * GAUNTLET grader. The `GauntletItem.answer` column is SERVER-ONLY — it is
 * parsed here and never serialized back to the client. mcq option *texts*
 * are public and already shipped to the board by the page component.
 */
type AnswerSpec = { type: "input" | "mcq"; accepted: string[]; options?: string[] };

export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const itemId = Number(body?.itemId);
  const value = String(body?.value ?? "");
  if (!Number.isInteger(itemId) || itemId < 1 || itemId > 100) {
    return NextResponse.json({ error: "Unknown gauntlet item." }, { status: 400 });
  }
  if (!value.trim()) {
    return NextResponse.json({ error: "Missing answer." }, { status: 400 });
  }

  const item = await prisma.gauntletItem.findUnique({ where: { id: itemId } });
  if (!item) return NextResponse.json({ error: "Unknown gauntlet item." }, { status: 404 });

  const spec = JSON.parse(item.answer) as AnswerSpec;
  if (!Array.isArray(spec.accepted) || spec.accepted.length === 0) {
    return NextResponse.json({ error: "Malformed item." }, { status: 500 });
  }

  if (!answerMatches(value, spec.accepted)) {
    return NextResponse.json({ correct: false });
  }

  // Correct — record the solve and award XP exactly once (unique constraints
  // on GauntletSolve(userId,itemId) and XpLedger.idemKey make retries no-ops).
  const alreadySolved = await prisma.gauntletSolve.findUnique({
    where: { userId_itemId: { userId: user.id, itemId: item.id } },
  });
  if (alreadySolved) {
    return NextResponse.json({ correct: true, xpAwarded: 0, total: user.xp });
  }

  const { awarded, total } = await awardXp(
    user.id,
    `gauntlet:${item.id}`,
    item.points,
    `Gauntlet check: ${item.title}`
  );
  await prisma.gauntletSolve
    .create({ data: { userId: user.id, itemId: item.id } })
    .catch(() => {}); // unique race — a concurrent request recorded the solve

  return NextResponse.json({ correct: true, xpAwarded: awarded ? item.points : 0, total });
}
