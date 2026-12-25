import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp, answerMatches } from "@/lib/xp";

/**
 * POST {slug, flag} — grade a jeopardy challenge flag.
 * Correct => idempotent XP award + CtfSolve row; first solver takes a 10% blood bonus.
 * Wrong => {correct:false}, no penalty. Anonymous => 401, no rows ever.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const slug = String(body?.slug ?? "");
  const flag = String(body?.flag ?? "");
  if (!slug || !flag.trim()) {
    return NextResponse.json({ error: "Missing challenge or flag." }, { status: 400 });
  }

  const challenge = await prisma.ctfChallenge.findUnique({ where: { slug } });
  if (!challenge) return NextResponse.json({ error: "Unknown challenge." }, { status: 404 });

  if (!answerMatches(flag, [challenge.flag])) {
    const fresh = await prisma.user.findUnique({ where: { id: user.id }, select: { xp: true } });
    return NextResponse.json({ correct: false, total: fresh?.xp ?? 0 });
  }

  // already solved by this user — no second award, no double count
  const existing = await prisma.ctfSolve.findUnique({
    where: { userId_challengeSlug: { userId: user.id, challengeSlug: slug } },
  });
  if (existing) {
    const fresh = await prisma.user.findUnique({ where: { id: user.id }, select: { xp: true } });
    return NextResponse.json({ correct: true, alreadySolved: true, total: fresh?.xp ?? 0 });
  }

  // first blood: no solve rows exist for this challenge anywhere yet
  const priorSolves = await prisma.ctfSolve.count({ where: { challengeSlug: slug } });
  const isBlood = priorSolves === 0;

  const created = await prisma.ctfSolve
    .create({ data: { userId: user.id, challengeSlug: slug, isBlood } })
    .catch(() => null); // unique(userId, challengeSlug) race — concurrent submit beat us
  if (!created) {
    const fresh = await prisma.user.findUnique({ where: { id: user.id }, select: { xp: true } });
    return NextResponse.json({ correct: true, alreadySolved: true, total: fresh?.xp ?? 0 });
  }

  const main = await awardXp(user.id, `ctf:${slug}`, challenge.points, `CTF solved: ${challenge.title}`);

  let bloodBonus = 0;
  let total = main.total;
  if (isBlood) {
    const bonus = Math.round(challenge.points * 0.1);
    const blood = await awardXp(user.id, `ctf-blood:${slug}`, bonus, `First blood: ${challenge.title}`);
    bloodBonus = blood.awarded ? bonus : 0;
    total = blood.total;
  }

  await prisma.ctfSolve.update({
    where: { id: created.id },
    data: { xpAwarded: (main.awarded ? challenge.points : 0) + bloodBonus },
  });
  await prisma.ctfChallenge.update({ where: { slug }, data: { solves: { increment: 1 } } });

  return NextResponse.json({
    correct: true,
    isBlood,
    xpAwarded: main.awarded ? challenge.points : 0,
    bloodBonus,
    total,
  });
}
