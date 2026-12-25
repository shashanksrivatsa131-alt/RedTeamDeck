import { AI_RED_COURSES_A } from "../prisma/content/academy-ai-red";
import { AI_RED_COURSES_B } from "../prisma/content/academy-ai-red2";
import { AI_RED_COURSES_C } from "../prisma/content/academy-ai-red3";

const all = [...AI_RED_COURSES_A, ...AI_RED_COURSES_B, ...AI_RED_COURSES_C];
console.log(`courses: ${all.length}`);
let leaks = 0;
for (const c of all) {
  if (c.lessons.length !== 4) throw new Error(`${c.slug}: ${c.lessons.length} lessons`);
  if (c.assessment.questions.length !== 5) throw new Error(`${c.slug}: assessment questions`);
  if (c.assessment.answers.length !== 5) throw new Error(`${c.slug}: assessment answers`);
  for (const l of c.lessons) {
    if (!l.id.startsWith(`${c.slug}-L`)) throw new Error(`${l.id} bad id`);
    if (l.hints.length !== 3) throw new Error(`${l.id}: hints ${l.hints.length}`);
    if (!l.guidewalk || l.guidewalk.length < 3) throw new Error(`${l.id}: guidewalk`);
    if (!l.theory || l.theory.length < 5) throw new Error(`${l.id}: theory ${l.theory?.length} (contract: 5-9)`);
    // CONTRACT: answer never appears verbatim in task, hints, guidewalk (theory is the teaching surface)
    const blob = (l.task.prompt + l.task.format + l.task.example + l.hints.join(" ") + l.guidewalk.join(" ")).toLowerCase();
    for (const a of l.answer.accepted) {
      if (a.length > 3 && blob.includes(a.toLowerCase())) {
        console.log(`  LEAK ${l.id}: "${a}"`);
        leaks++;
      }
    }
  }
  c.assessment.answers.forEach((ans, i) => {
    const q = c.assessment.questions[i];
    if (ans.idxs) { for (const ix of ans.idxs) if (ix >= q.options.length) throw new Error(`${c.slug} Q${i+1}: idx oor`); }
    else if (ans.idx >= q.options.length) throw new Error(`${c.slug} Q${i+1}: idx oor`);
  });
}
console.log(leaks === 0 ? "ZERO CONTRACT LEAKS" : `${leaks} leaks remain`);
console.log("STRUCTURE OK");
