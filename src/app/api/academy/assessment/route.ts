import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp } from "@/lib/xp";

type Q = { q: string; options: string[]; multi?: boolean };
type A = { idx?: number; idxs?: number[]; why: string };

type Pick = number | number[] | null;

/** A question is answered when a single pick is a number, or a multi pick is a non-empty array. */
function answered(pick: Pick, multi?: boolean): boolean {
  if (multi) return Array.isArray(pick) && pick.length > 0;
  return typeof pick === "number";
}

/** Multi answers are correct on exact set equality (order-independent). */
function multiCorrect(pick: Pick, idxs: number[]): boolean {
  if (!Array.isArray(pick) || pick.length === 0) return false;
  const a = [...new Set(pick)].sort((x, y) => x - y);
  const b = [...new Set(idxs)].sort((x, y) => x - y);
  return a.length === b.length && a.every((v, k) => v === b[k]);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const courseId = Number(body?.courseId);
  const picks = body?.answers as Pick[] | undefined;
  if (!courseId || !Array.isArray(picks) || picks.length !== 5) {
    return NextResponse.json({ error: "Answer all five questions." }, { status: 400 });
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { assessment: true },
  });
  if (!course?.assessment) return NextResponse.json({ error: "Unknown assessment." }, { status: 404 });

  const questions = JSON.parse(course.assessment.questions) as Q[];
  const answers = JSON.parse(course.assessment.answers) as A[];

  if (!picks.every((p, i) => answered(p, questions[i]?.multi))) {
    return NextResponse.json({ error: "Answer all five questions." }, { status: 400 });
  }

  const results = questions.map((q, i) => {
    const a = answers[i];
    if (q.multi && Array.isArray(a.idxs)) {
      return {
        q: q.q,
        multi: true as const,
        your: picks[i],
        correctIdxs: a.idxs,
        correct: multiCorrect(picks[i], a.idxs),
        why: a.why,
      };
    }
    return {
      q: q.q,
      multi: false as const,
      your: picks[i],
      correctIdx: typeof a.idx === "number" ? a.idx : -1,
      correct: picks[i] === a.idx,
      why: a.why,
    };
  });
  const score = results.filter((r) => r.correct).length;
  const passed = score >= course.assessment.passScore;

  let xpAwarded = 0;
  if (passed) {
    const { awarded } = await awardXp(
      user.id,
      `exam:${course.slug}`,
      course.assessment.xp,
      `Assessment passed: ${course.slug}`
    );
    xpAwarded = awarded ? course.assessment.xp : 0;
  }

  await prisma.assessmentProgress.upsert({
    where: { userId_courseId: { userId: user.id, courseId } },
    create: { userId: user.id, courseId, score, passed, xpAwarded, attempts: 1 },
    update: {
      score,
      passed,
      attempts: { increment: 1 },
      // only overwrite xpAwarded when this attempt actually awarded —
      // `{ set: undefined }` is rejected by Prisma for Int fields
      ...(xpAwarded > 0 ? { xpAwarded: { set: xpAwarded } } : {}),
    },
  });

  return NextResponse.json({ score, passed, passScore: course.assessment.passScore, xpAwarded, results });
}
