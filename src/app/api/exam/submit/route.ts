import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { gradeAttempt } from "@/lib/exam";

/** POST /api/exam/submit { attemptId } → full graded review (answers revealed HERE, post-submission only). */
export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const attemptId = Number(body?.attemptId);
  if (!attemptId) return NextResponse.json({ error: "Missing attempt." }, { status: 400 });

  const attempt = await prisma.examAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.userId !== user.id) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }

  // Re-submitting a graded attempt is idempotent: return the stored review without re-awarding.
  const review = await gradeAttempt(attemptId, { persist: true, awardXpIfPass: true });
  if (!review) return NextResponse.json({ error: "Exam missing." }, { status: 404 });
  return NextResponse.json(review);
}
