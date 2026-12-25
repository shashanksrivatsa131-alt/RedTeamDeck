import { AI_RED_COURSES_A } from "../prisma/content/academy-ai-red";
import { AI_RED_COURSES_B } from "../prisma/content/academy-ai-red2";
import { AI_RED_COURSES_C } from "../prisma/content/academy-ai-red3";
import { MOB_COURSES } from "../prisma/content/academy-mobile";
const all = [...AI_RED_COURSES_A, ...AI_RED_COURSES_B, ...AI_RED_COURSES_C];
for (const c of all) {
  console.log(c.slug, c.lessons.map(l => `${l.id.slice(-2)}:${l.theory.length}`).join(" "));
}
console.log("--- mobile baseline ---");
for (const c of MOB_COURSES.slice(0, 3)) {
  console.log(c.slug, c.lessons.map(l => `${l.id.slice(-2)}:${l.theory.length}`).join(" "));
}
