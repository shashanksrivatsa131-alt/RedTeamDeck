import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

/** POST /api/exam/answer { attemptId, idx, value } → { saved }
 *  Persists the candidate's CURRENT answer (number | number[] | string) for one question.
 *  Returns nothing about correctness — grading happens only at submit. */
export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const attemptId = Number(body?.attemptId);
  const idx = Number(body?.idx);
  const value = body?.value;
  if (!attemptId || !idx || value === undefined || value === null) {
    return NextResponse.json({ error: "Missing attempt, question or answer." }, { status: 400 });
  }

  const attempt = await prisma.examAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.userId !== user.id) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }
  if (attempt.submittedAt) {
    return NextResponse.json({ error: "This attempt was already submitted." }, { status: 409 });
  }
  if (attempt.endsAt < new Date()) {
    return NextResponse.json({ error: "Time is up — submit the exam." }, { status: 409 });
  }

  const question = await prisma.examQuestion.findUnique({
    where: { examSlug_idx: { examSlug: attempt.examSlug, idx } },
  });
  if (!question) return NextResponse.json({ error: "Question not in this exam." }, { status: 404 });

  await prisma.examResponse.upsert({
    where: { attemptId_idx: { attemptId, idx } },
    create: { attemptId, idx, value: JSON.stringify(value) },
    update: { value: JSON.stringify(value) },
  });

  return NextResponse.json({ saved: true });
}
