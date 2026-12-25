import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp } from "@/lib/xp";

/**
 * VAPT Engagement Simulator grader — server-side only.
 * The phase's answer key (`answers` column) is NEVER sent to the client.
 *
 * Grading rules:
 *  - mcq   : exact index match → full points
 *  - multi : exact set match (order-insensitive) → full points
 *  - order : exact sequence match → full points
 *  - phase passes at ≥70% of total points; XP awarded once per phase (ledger idem key)
 *  - per-question `explain` (the professional debrief) is returned ONLY with the
 *    graded result — never embedded in the page payload.
 */
type PhaseQuestion = { id: string; prompt: string; type: "mcq" | "multi" | "order"; options: string[] };
type PhaseAnswer = { id: string; correct: number | number[]; explain: string };
type GradedQuestion = {
  id: string;
  correct: boolean;
  yours: number | number[];
  expected: number | number[];
  explain: string;
  points: number;
  maxPoints: number;
};

export async function POST(req: Request) {
  const user = await getCurrentUser();

  let body: { phaseId?: string; answers?: Record<string, number | number[]> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { phaseId, answers: submitted } = body;
  if (typeof phaseId !== "string" || !submitted || typeof submitted !== "object") {
    return NextResponse.json({ error: "phaseId and answers are required." }, { status: 400 });
  }

  const phase = await prisma.vaptPhase.findUnique({ where: { id: phaseId } });
  if (!phase) {
    return NextResponse.json({ error: "Unknown engagement phase." }, { status: 404 });
  }

  const questions: PhaseQuestion[] = JSON.parse(phase.questions);
  const answerKey: PhaseAnswer[] = JSON.parse(phase.answers);

  // grade each question (10 pts per question, proportional per phase)
  const perQ = Math.max(10, Math.round(phase.xp / Math.max(questions.length, 1)));
  const graded: GradedQuestion[] = [];
  let score = 0;
  const maxScore = questions.length * perQ;

  for (const q of questions) {
    const key = answerKey.find((a) => a.id === q.id);
    const yours = submitted[q.id];
    let correct = false;
    if (key) {
      const expected = key.correct;
      if (q.type === "mcq") {
        correct = typeof yours === "number" && yours === (expected as number);
      } else {
        // multi: order-insensitive set equality · order: exact sequence equality
        const a = Array.isArray(yours) ? yours : [];
        const e = Array.isArray(expected) ? expected : [expected as number];
        if (q.type === "multi") {
          correct = a.length === e.length && [...a].sort().join(",") === [...e].sort().join(",");
        } else {
          correct = a.length === e.length && a.every((v, i) => v === e[i]);
        }
      }
    }
    const pts = correct ? perQ : 0;
    score += pts;
    graded.push({
      id: q.id,
      correct,
      yours: yours ?? (q.type === "mcq" ? -1 : []),
      expected: key ? key.correct : [],
      explain: key?.explain ?? "",
      points: pts,
      maxPoints: perQ,
    });
  }

  const passed = score / Math.max(maxScore, 1) >= 0.7;
  const prev = await prisma.vaptProgress.findUnique({
    where: { userId_phaseId: { userId: user.id, phaseId } },
  });

  let xpAwarded = 0;
  let totalXp = (await prisma.user.findUnique({ where: { id: user.id } }))?.xp ?? 0;

  if (passed && !prev) {
    const xp = await awardXp(user.id, `vapt:${phaseId}`, phase.xp, `VAPT phase completed: ${phase.title}`);
    xpAwarded = xp.awarded ? phase.xp : 0;
    totalXp = xp.total;
    await prisma.vaptProgress.create({
      data: {
        userId: user.id,
        phaseId,
        score,
        maxScore,
        passed: true,
        answers: JSON.stringify(graded),
        xpAwarded,
      },
    });
  } else if (passed && prev) {
    // keep the best score on record; no re-award
    if (score > prev.score) {
      await prisma.vaptProgress.update({
        where: { userId_phaseId: { userId: user.id, phaseId } },
        data: { score, maxScore, answers: JSON.stringify(graded) },
      });
    }
  }

  return NextResponse.json({
    phaseId,
    score,
    maxScore,
    pct: Math.round((score / Math.max(maxScore, 1)) * 100),
    passed,
    alreadyPassed: Boolean(prev),
    xpAwarded,
    totalXp,
    graded,
  });
}
