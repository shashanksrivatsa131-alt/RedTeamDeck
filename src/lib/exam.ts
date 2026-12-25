import prisma from "@/lib/prisma";
import { awardXp, normalizeAnswer } from "@/lib/xp";

/**
 * Exam grading engine — SERVER ONLY.
 * Shared by the submit API and the review page so both always agree.
 * Answer specs (`answer` column) never appear in any client payload.
 */

export type AnswerSpec = {
  type: "mcq" | "multi" | "input" | "contains";
  idx?: number;
  idxs?: number[];
  accepted?: string[];
  explain: string;
};

export type GradedQuestion = {
  idx: number;
  type: string; // mcq | multi | scenario | practical
  domain: string;
  points: number;
  prompt: string;
  options: string[] | null;
  scenario: { brief: string; artifacts: { name: string; body: string }[]; task: string; format: string } | null;
  practical: { brief: string; task: string; format: string } | null; // env not needed post-submission
  // candidate side
  your: string | null; // display form of the submission
  // answer side (revealed only after submission)
  correct: boolean;
  awarded: number;
  expected: string; // display form of the correct answer
  explain: string;
};

export type GradedAttempt = {
  attemptId: number;
  examSlug: string;
  examName: string;
  cert: string;
  passPct: number;
  startedAt: string;
  submittedAt: string;
  score: number;
  maxScore: number;
  pct: number;
  passed: boolean;
  xpAwarded: number;
  answered: number;
  total: number;
  questions: GradedQuestion[];
};

/** Normalize a submission the same way `contains` grading does. */
function norm(v: string): string {
  return normalizeAnswer(v);
}

/** Grade one submission against its (server-only) answer spec. */
export function gradeOne(spec: AnswerSpec, value: unknown): { correct: boolean; expected: string } {
  switch (spec.type) {
    case "mcq": {
      const correct = typeof value === "number" && value === spec.idx;
      return { correct, expected: `Option ${spec.idx !== undefined ? spec.idx + 1 : "?"}` };
    }
    case "multi": {
      const want = [...(spec.idxs ?? [])].sort((a, b) => a - b);
      const got = Array.isArray(value) ? [...value].sort((a, b) => a - b) : [];
      const correct = want.length === got.length && want.every((w, i) => w === got[i]);
      return { correct, expected: (spec.idxs ?? []).map((i) => `Option ${i + 1}`).join(" + ") };
    }
    case "input": {
      const correct = typeof value === "string" && (spec.accepted ?? []).some((a) => norm(a) === norm(value));
      return { correct, expected: spec.accepted?.[0] ?? "" };
    }
    case "contains": {
      const submitted = typeof value === "string" ? norm(value) : "";
      const correct =
        typeof value === "string" && (spec.accepted ?? []).length > 0 &&
        (spec.accepted ?? []).every((token) => submitted.includes(norm(token)));
      return { correct, expected: (spec.accepted ?? []).join(" ") };
    }
    default:
      return { correct: false, expected: "" };
  }
}

/** Display form of a stored submission (number | number[] | string → human text). */
export function displayValue(value: unknown, options: string[] | null): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return options?.[value] ?? `Option ${value + 1}`;
  if (Array.isArray(value)) return value.map((v) => options?.[v] ?? `Option ${v + 1}`).join(" + ");
  return String(value);
}

/** Full grade + persist + (optionally) award XP. Returns the complete review. */
export async function gradeAttempt(attemptId: number, opts: { persist: boolean; awardXpIfPass: boolean }): Promise<GradedAttempt | null> {
  const attempt = await prisma.examAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt) return null;
  const exam = await prisma.exam.findUnique({ where: { slug: attempt.examSlug } });
  if (!exam) return null;

  const [questions, responses] = await Promise.all([
    prisma.examQuestion.findMany({ where: { examSlug: attempt.examSlug }, orderBy: { idx: "asc" } }),
    prisma.examResponse.findMany({ where: { attemptId } }),
  ]);
  const byIdx = new Map(responses.map((r) => [r.idx, JSON.parse(r.value)]));

  let score = 0;
  let answered = 0;
  const graded: GradedQuestion[] = [];

  for (const q of questions) {
    const spec = JSON.parse(q.answer) as AnswerSpec;
    const raw = byIdx.get(q.idx);
    // persisted rows for unanswered questions hold literal `null` — do not count them as answered
    if (raw !== undefined && raw !== null) answered++;
    const options = q.options ? (JSON.parse(q.options) as string[]) : null;
    const { correct, expected } = gradeOne(spec, raw);
    const awarded = correct ? q.points : 0;
    score += awarded;
    graded.push({
      idx: q.idx,
      type: q.type,
      domain: q.domain,
      points: q.points,
      prompt: q.prompt,
      options,
      scenario: q.scenario ? JSON.parse(q.scenario) : null,
      practical: q.practical ? JSON.parse(q.practical) : null,
      your: displayValue(raw, options),
      correct,
      awarded,
      expected,
      explain: spec.explain,
    });
  }

  const maxScore = questions.reduce((s, q) => s + q.points, 0);
  const pct = maxScore === 0 ? 0 : Math.round((score / maxScore) * 1000) / 10;
  const passed = pct >= exam.passPct;

  let xpAwarded = 0;
  if (opts.awardXpIfPass && passed && !attempt.submittedAt) {
    const res = await awardXp(attempt.userId, `exam:pass:${attempt.examSlug}`, exam.xp, `Certification passed: ${exam.cert}`);
    xpAwarded = res.awarded ? exam.xp : 0;
  }

  if (opts.persist && !attempt.submittedAt) {
    await prisma.$transaction([
      ...graded.map((g) =>
        prisma.examResponse.upsert({
          where: { attemptId_idx: { attemptId, idx: g.idx } },
          create: { attemptId, idx: g.idx, value: JSON.stringify(byIdx.get(g.idx) ?? null), correct: g.correct, points: g.awarded },
          update: { correct: g.correct, points: g.awarded },
        })
      ),
      prisma.examAttempt.update({
        where: { id: attemptId },
        data: { submittedAt: new Date(), score, maxScore, passed, xpAwarded },
      }),
    ]);
  }

  return {
    attemptId: attempt.id,
    examSlug: attempt.examSlug,
    examName: exam.name,
    cert: exam.cert,
    passPct: exam.passPct,
    startedAt: attempt.startedAt.toISOString(),
    submittedAt: (attempt.submittedAt ?? new Date()).toISOString(),
    score,
    maxScore,
    pct,
    passed,
    xpAwarded,
    answered,
    total: questions.length,
    questions: graded,
  };
}
