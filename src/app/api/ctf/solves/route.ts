import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

/**
 * GET — aggregated, public arena data for the scoreboard:
 * solve counts per challenge + per machine, plus the requesting user's own
 * solves. No flags, no writeups — public fields only.
 */
export async function GET() {
  const user = await getCurrentUser();

  const [challenges, machines] = await Promise.all([
    prisma.ctfChallenge.findMany({ orderBy: { order: "asc" }, select: { slug: true, solves: true } }),
    prisma.ctfMachine.findMany({ orderBy: { order: "asc" }, select: { slug: true, solves: true } }),
  ]);

  const mine: {
    challenges: string[];
    blood: string[];
    machines: { slug: string; stages: number[] }[];
  } = { challenges: [], blood: [], machines: [] };

  if (user) {
    const [cs, ms] = await Promise.all([
      prisma.ctfSolve.findMany({
        where: { userId: user.id },
        select: { challengeSlug: true, isBlood: true },
      }),
      prisma.machineStageSolve.findMany({
        where: { userId: user.id },
        select: { machineSlug: true, stageIdx: true },
      }),
    ]);
    mine.challenges = cs.map((c) => c.challengeSlug);
    mine.blood = cs.filter((c) => c.isBlood).map((c) => c.challengeSlug);
    mine.machines = [...new Set(ms.map((m) => m.machineSlug))].map((slug) => ({
      slug,
      stages: ms.filter((m) => m.machineSlug === slug).map((m) => m.stageIdx),
    }));
  }

  return NextResponse.json({ challenges, machines, mine });
}
