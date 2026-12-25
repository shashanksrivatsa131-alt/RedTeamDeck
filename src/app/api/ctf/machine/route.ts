import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp, answerMatches } from "@/lib/xp";

type StageSpec = { stage: number; name: string; prompt: string; flag: string; hint: string };

/**
 * POST {slug, stage (0-based idx), flag} — grade one machine stage.
 * Each stage is worth round(points/3) XP; the first solver of a stage globally
 * takes a 10% blood bonus. Completing all 3 stages counts a machine solve once.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const slug = String(body?.slug ?? "");
  const stage = Number(body?.stage);
  const flag = String(body?.flag ?? "");
  if (!slug || !flag.trim() || !Number.isInteger(stage) || stage < 0) {
    return NextResponse.json({ error: "Missing machine, stage or flag." }, { status: 400 });
  }

  const machine = await prisma.ctfMachine.findUnique({ where: { slug } });
  if (!machine) return NextResponse.json({ error: "Unknown machine." }, { status: 404 });

  const stages = JSON.parse(machine.stages) as StageSpec[];
  if (stage >= stages.length) {
    return NextResponse.json({ error: "No such stage on this machine." }, { status: 400 });
  }
  const spec = stages[stage];

  if (!answerMatches(flag, [spec.flag])) {
    const fresh = await prisma.user.findUnique({ where: { id: user.id }, select: { xp: true } });
    return NextResponse.json({ correct: false, total: fresh?.xp ?? 0 });
  }

  // this user already cleared this stage — no second award
  const existing = await prisma.machineStageSolve.findUnique({
    where: { userId_machineSlug_stageIdx: { userId: user.id, machineSlug: slug, stageIdx: stage } },
  });
  if (existing) {
    const fresh = await prisma.user.findUnique({ where: { id: user.id }, select: { xp: true } });
    return NextResponse.json({ correct: true, alreadySolved: true, total: fresh?.xp ?? 0 });
  }

  // stage first blood: no rows for this machine+stage anywhere yet
  const prior = await prisma.machineStageSolve.count({ where: { machineSlug: slug, stageIdx: stage } });
  const isBlood = prior === 0;
  const stageXp = Math.round(machine.points / 3);

  const created = await prisma.machineStageSolve
    .create({ data: { userId: user.id, machineSlug: slug, stageIdx: stage, isBlood } })
    .catch(() => null); // unique(userId, machineSlug, stageIdx) race
  if (!created) {
    const fresh = await prisma.user.findUnique({ where: { id: user.id }, select: { xp: true } });
    return NextResponse.json({ correct: true, alreadySolved: true, total: fresh?.xp ?? 0 });
  }

  const main = await awardXp(
    user.id,
    `machine:${slug}:${stage}`,
    stageXp,
    `Machine stage cleared: ${machine.name} · ${spec.name}`
  );

  let bloodBonus = 0;
  let total = main.total;
  if (isBlood) {
    const bonus = Math.round(stageXp * 0.1);
    const blood = await awardXp(
      user.id,
      `machine-blood:${slug}:${stage}`,
      bonus,
      `First blood: ${machine.name} · ${spec.name}`
    );
    bloodBonus = blood.awarded ? bonus : 0;
    total = blood.total;
  }

  await prisma.machineStageSolve.update({
    where: { id: created.id },
    data: { xpAwarded: (main.awarded ? stageXp : 0) + bloodBonus },
  });

  // all stages cleared => the machine counts as solved, once per user
  const myStages = await prisma.machineStageSolve.count({ where: { userId: user.id, machineSlug: slug } });
  let rooted = false;
  if (myStages >= stages.length) {
    await prisma.ctfMachine.update({ where: { slug }, data: { solves: { increment: 1 } } });
    rooted = true;
  }

  return NextResponse.json({
    correct: true,
    isBlood,
    xpAwarded: main.awarded ? stageXp : 0,
    bloodBonus,
    rooted,
    total,
  });
}
