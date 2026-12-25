import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const courses = await prisma.course.findMany({ select: { slug: true, code: true, title: true, level: true }, orderBy: { slug: "asc" } });
  for (const c of courses) console.log(`${c.slug} | ${c.code} | ${c.title} | ${c.level}`);
}
main();
