import { ADV_RED_COURSES } from "../prisma/content/academy-adv-red";
for (const c of ADV_RED_COURSES) console.log(`${c.slug} "${c.title}" level=${c.level} hours=${c.hours} lessons=${c.lessons.length}`);
