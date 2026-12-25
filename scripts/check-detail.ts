import { EXAM_RED201 } from "../prisma/content/exam-red201";
import { EXAM_RED401 } from "../prisma/content/exam-red401";

console.log("red-201 last idx:", EXAM_RED201.questions[EXAM_RED201.questions.length - 1].idx);
const PRACTICAL = [5,15,25,35,45,55,65,75,85,95];
const SCENARIO = [9,19,29,39,49,59,69,79,89,99,22,42,62,82];
const MULTI = [7,17,27,37,47,57,67,77,87,97,3,13];
const present = new Set(EXAM_RED201.questions.map((q) => q.idx));
const missing: string[] = [];
for (let i = 1; i <= 100; i++) {
  if (!present.has(i)) {
    const t = PRACTICAL.includes(i) ? "practical(30)" : SCENARIO.includes(i) ? "scenario(20)" : MULTI.includes(i) ? "multi(10)" : "mcq(10)";
    missing.push(`Q${i}:${t}`);
  }
}
console.log("red-201 missing:", missing.join(" "));

for (const q of EXAM_RED401.questions.filter((x) => x.type === "practical")) {
  const env = q.practical!.env;
  console.log(`red-401 Q${q.idx}: files=${Object.keys(env.files).length} commands=${Object.keys(env.commands ?? {}).length} systems=${(env.systems ?? []).length} host=${env.host}`);
}
for (const q of EXAM_RED201.questions.filter((x) => x.type === "practical")) {
  const env = q.practical!.env;
  console.log(`red-201 Q${q.idx}: files=${Object.keys(env.files).length} commands=${Object.keys(env.commands ?? {}).length} systems=${(env.systems ?? []).length}`);
}
