import prisma from "@/lib/prisma";

/**
 * Idempotent XP award. Every award has a unique idemKey (e.g. "lesson:WEB-401-L2").
 * The XpLedger unique constraint guarantees one award per key per user,
 * no matter how many times the client retries the request.
 */
export async function awardXp(
  userId: string,
  idemKey: string,
  amount: number,
  reason: string
): Promise<{ awarded: boolean; total: number }> {
  const existing = await prisma.xpLedger.findUnique({
    where: { idemKey: `${userId}:${idemKey}` },
  });
  if (existing) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    return { awarded: false, total: user?.xp ?? 0 };
  }
  try {
    await prisma.xpLedger.create({
      data: { userId, idemKey: `${userId}:${idemKey}`, amount, reason },
    });
  } catch {
    // unique race — already awarded
    const user = await prisma.user.findUnique({ where: { id: userId } });
    return { awarded: false, total: user?.xp ?? 0 };
  }
  const user = await prisma.user.update({
    where: { id: userId },
    data: { xp: { increment: amount }, lastSeenAt: new Date() },
  });
  // Gamification hooks — evaluate achievements + daily objectives after every
  // REAL award. Bonus keys (ach:/daily:) skip the hooks so there is no recursion.
  if (!idemKey.startsWith("ach:") && !idemKey.startsWith("daily:")) {
    try {
      const [{ evaluateAchievements }, { dailyTick }] = await Promise.all([
        import("@/lib/achievements"),
        import("@/lib/daily"),
      ]);
      await Promise.all([evaluateAchievements(userId), dailyTick(userId)]);
    } catch {
      // hooks must never break the award path
    }
    // bonuses may have landed — report a fresh total
    const fresh = await prisma.user.findUnique({ where: { id: userId }, select: { xp: true } });
    return { awarded: true, total: fresh?.xp ?? user.xp };
  }
  return { awarded: true, total: user.xp };
}

/** Answer checking shared by every grader. Case-insensitive, trims whitespace. */
export function normalizeAnswer(v: string): string {
  return v.trim().replace(/\s+/g, " ").toLowerCase();
}

export function answerMatches(input: string, accepted: string[]): boolean {
  const norm = normalizeAnswer(input);
  const normAccepted = accepted.map(normalizeAnswer);
  return normAccepted.includes(norm);
}
