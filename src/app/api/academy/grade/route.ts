import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp, answerMatches } from "@/lib/xp";

type AnswerSpec = { type: string; accepted: string[]; explain: string };

export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const lessonId = String(body?.lessonId ?? "");
  const submitted = String(body?.answer ?? "");
  if (!lessonId || !submitted.trim()) {
    return NextResponse.json({ error: "Missing lesson or answer." }, { status: 400 });
  }

  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) return NextResponse.json({ error: "Unknown lesson." }, { status: 404 });

  const spec = JSON.parse(lesson.answer) as AnswerSpec;
  const correct = answerMatches(submitted, spec.accepted);

  const progressId = `${user.id}:${lessonId}`;
  const existing = await prisma.lessonProgress.findUnique({ where: { id: progressId } });
  const mode = (existing?.mode ?? "standard") as "guided" | "standard" | "pro";
  const mult = mode === "pro" ? 1.5 : mode === "standard" ? 1.25 : 1;
  const hintsUsed = existing?.hintsUsed ?? 0;
  const hintPenalty = hintsUsed > 0 ? 0.9 : 1;

  if (correct && !existing?.completed) {
    const xp = Math.max(40, Math.round((lesson.xp * mult * hintPenalty) / 10) * 10);
    const { awarded, total } = await awardXp(user.id, `lesson:${lessonId}`, xp, `Lesson cleared: ${lessonId}`);
    await prisma.lessonProgress.upsert({
      where: { id: progressId },
      create: {
        id: progressId, userId: user.id, lessonId, mode, completed: true,
        hintsUsed: existing?.hintsUsed ?? 0, attempts: (existing?.attempts ?? 0) + 1,
        xpAwarded: awarded ? xp : 0, completedAt: new Date(),
      },
      update: {
        completed: true, attempts: { increment: 1 }, xpAwarded: xp, mode, completedAt: new Date(),
      },
    });
    return NextResponse.json({ correct: true, explain: spec.explain, xpAwarded: awarded ? xp : 0, total });
  }

  // wrong answer (or already-complete resubmission)
  await prisma.lessonProgress.upsert({
    where: { id: progressId },
    create: { id: progressId, userId: user.id, lessonId, mode, attempts: 1 },
    update: { attempts: { increment: 1 } },
  });
  return NextResponse.json({ correct, explain: correct ? spec.explain : undefined });
}
