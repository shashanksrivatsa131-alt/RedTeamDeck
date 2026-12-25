import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp } from "@/lib/xp";

/**
 * Intel case-file comprehension quiz — server-graded.
 * The correct answer index and explanation are read from the DB here and
 * NEVER serialized to the client until the operator has solved the case.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();

  let body: { caseSlug?: string; option?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { caseSlug, option } = body;
  if (typeof caseSlug !== "string" || typeof option !== "number") {
    return NextResponse.json({ error: "caseSlug and option are required." }, { status: 400 });
  }

  const quiz = await prisma.intelQuiz.findUnique({ where: { caseSlug } });
  if (!quiz) {
    return NextResponse.json({ error: "No quiz for that case." }, { status: 404 });
  }

  const existing = await prisma.intelQuizSolve.findUnique({
    where: { userId_caseSlug: { userId: user.id, caseSlug } },
  });
  if (existing) {
    const u = await prisma.user.findUnique({ where: { id: user.id } });
    return NextResponse.json({
      correct: true,
      alreadySolved: true,
      xpAwarded: 0,
      explain: quiz.explain,
      totalXp: u?.xp ?? 0,
    });
  }

  if (option === quiz.answer) {
    const xp = await awardXp(user.id, `intel:${caseSlug}`, quiz.xp, `Intel case reviewed: ${caseSlug}`);
    await prisma.intelQuizSolve.create({
      data: { userId: user.id, caseSlug, xpAwarded: xp.awarded ? quiz.xp : 0 },
    });
    return NextResponse.json({
      correct: true,
      alreadySolved: false,
      xpAwarded: xp.awarded ? quiz.xp : 0,
      explain: quiz.explain,
      totalXp: xp.total,
    });
  }

  return NextResponse.json({ correct: false, alreadySolved: false, xpAwarded: 0 });
}
