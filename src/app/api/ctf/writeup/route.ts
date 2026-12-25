import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

/**
 * GET ?slug=<challenge> | ?machine=<machine> — the SERVER-LOCK writeup gate.
 * The writeup text only crosses the wire for a user who has actually solved
 * the challenge (CtfSolve row) or rooted the machine (all 3 MachineStageSolve
 * rows). Everyone else — including anonymous — gets {locked:true} and nothing
 * that hints at which resource was asked about.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const slug = url.searchParams.get("slug");
  const machine = url.searchParams.get("machine");
  if ((slug ? 1 : 0) + (machine ? 1 : 0) !== 1) {
    return NextResponse.json({ error: "Pass exactly one of slug or machine." }, { status: 400 });
  }

  if (slug) {
    const challenge = await prisma.ctfChallenge.findUnique({ where: { slug }, select: { writeup: true } });
    if (!challenge) return NextResponse.json({ error: "Unknown challenge." }, { status: 404 });

    const user = await getCurrentUser();

    const solve = await prisma.ctfSolve.findUnique({
      where: { userId_challengeSlug: { userId: user.id, challengeSlug: slug } },
      select: { id: true },
    });
    if (!solve) return NextResponse.json({ locked: true });
    return NextResponse.json({ writeup: challenge.writeup });
  }

  const m = await prisma.ctfMachine.findUnique({ where: { slug: machine as string }, select: { writeup: true } });
  if (!m) return NextResponse.json({ error: "Unknown machine." }, { status: 404 });

  const user = await getCurrentUser();

  const stageSolves = await prisma.machineStageSolve.count({
    where: { userId: user.id, machineSlug: machine as string },
  });
  if (stageSolves < 3) return NextResponse.json({ locked: true });
  return NextResponse.json({ writeup: m.writeup });
}
