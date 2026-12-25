import { EXAM_RED101 } from "../prisma/content/exam-red101";
import { EXAM_RED201 } from "../prisma/content/exam-red201";
import { EXAM_RED301 } from "../prisma/content/exam-red301";
import { EXAM_RED401 } from "../prisma/content/exam-red401";
import { EXAM_RED501 } from "../prisma/content/exam-red501";
import { EXAM_DEF601 } from "../prisma/content/exam-def601";
import { EXAM_GOV701 } from "../prisma/content/exam-gov701";

const PRACTICAL = [5,15,25,35,45,55,65,75,85,95];
const SCENARIO = [9,19,29,39,49,59,69,79,89,99,22,42,62,82];
const MULTI = [7,17,27,37,47,57,67,77,87,97,3,13];

for (const exam of [EXAM_RED101, EXAM_RED201, EXAM_RED301, EXAM_RED401, EXAM_RED501, EXAM_DEF601, EXAM_GOV701]) {
  const errs: string[] = [];
  const qs = exam.questions;
  if (qs.length !== 100) errs.push(`count=${qs.length}`);
  qs.forEach((q, i) => {
    if (q.idx !== i + 1) errs.push(`idx mismatch at ${i}: ${q.idx}`);
    const expected = PRACTICAL.includes(q.idx) ? "practical" : SCENARIO.includes(q.idx) ? "scenario" : MULTI.includes(q.idx) ? "multi" : "mcq";
    if (q.type !== expected) errs.push(`Q${q.idx} type=${q.type} expected=${expected}`);
    const expectedPts = q.type === "practical" ? 30 : q.type === "scenario" ? 20 : 10;
    if (q.points !== expectedPts) errs.push(`Q${q.idx} points=${q.points}`);
    if (q.type === "practical") {
      if (!q.practical?.env?.files || Object.keys(q.practical.env.files).length < 4) errs.push(`Q${q.idx} practical env too small`);
      const acc = q.answer.accepted?.[0] ?? "";
      if (!acc.startsWith("rtd{")) errs.push(`Q${q.idx} flag=${acc}`);
      const envValues = [
        ...Object.values(q.practical.env.files ?? {}),
        ...Object.values(q.practical.env.commands ?? {}),
        ...(q.practical.env.systems ?? []).flatMap((s) => [...Object.values(s.files ?? {}), ...Object.values(s.commands ?? {})]),
      ];
      if (!envValues.some((v) => v.includes(acc))) errs.push(`Q${q.idx} FLAG NOT DISCOVERABLE: ${acc}`);
      const publics = [q.prompt, q.practical.brief, q.practical.task, q.practical.format, ...(q.options ?? [])].join("|");
      if (publics.includes(acc)) errs.push(`Q${q.idx} FLAG LEAKED in public fields`);
    } else if (q.practical) errs.push(`Q${q.idx} non-practical has practical payload`);
    if ((q.type === "mcq" || q.type === "multi") && (!q.options || q.options.length < 4)) errs.push(`Q${q.idx} options missing`);
    if (q.type === "mcq" && q.answer.type === "mcq" && (q.answer.idx ?? -1) < 0) errs.push(`Q${q.idx} no mcq answer idx`);
    if (q.type === "multi" && !Array.isArray(q.answer.idxs)) errs.push(`Q${q.idx} multi without idxs`);
  });
  const total = qs.reduce((a, q) => a + q.points, 0);
  const counts: Record<string, number> = {};
  qs.forEach((q) => (counts[q.type] = (counts[q.type] ?? 0) + 1));
  console.log(`${exam.slug}: ${qs.length}q, ${total}pts, ${JSON.stringify(counts)}, level=${exam.level}, dur=${exam.durationMin}min, xp=${exam.xp} ${errs.length ? "ERRORS: " + errs.slice(0, 8).join("; ") : "OK"}`);
}
