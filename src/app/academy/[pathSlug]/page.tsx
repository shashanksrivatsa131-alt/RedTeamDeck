import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { LevelChip } from "@/components/md";

export default async function PathPage({ params }: { params: Promise<{ pathSlug: string }> }) {
  const { pathSlug } = await params;
  const user = await getCurrentUser();
  const path = await prisma.path.findUnique({
    where: { slug: pathSlug },
    include: { courses: { orderBy: { order: "asc" }, include: { lessons: { select: { id: true } } } } },
  });
  if (!path) notFound();

  let doneByCourse = new Map<number, number>();
  let examPassed = new Set<number>();
  if (user) {
    const rows = await prisma.lessonProgress.findMany({ where: { userId: user.id, completed: true }, select: { lessonId: true } });
    const doneIds = new Set<string>(rows.map((r) => r.lessonId));
    const all = await prisma.lesson.findMany({ select: { id: true, courseId: true } });
    doneByCourse = all.reduce((acc, l) => {
      if (doneIds.has(l.id)) acc.set(l.courseId, (acc.get(l.courseId) ?? 0) + 1);
      return acc;
    }, new Map<number, number>());
    const exams = await prisma.assessmentProgress.findMany({ where: { userId: user.id, passed: true }, select: { courseId: true } });
    examPassed = new Set<number>(exams.map((e) => e.courseId));
  }

  return (
    <div>
      <PageHeader
        eyebrow="Learning path"
        title={path.name}
        desc={path.description}
        chips={<span className="chip">{path.tagline}</span>}
      />
      <div className="space-y-2.5">
        {path.courses.map((c) => {
          const done = doneByCourse.get(c.id) ?? 0;
          const exam = examPassed.has(c.id) ? 1 : 0;
          const progress = Math.round(((done + exam) / 5) * 100);
          return (
            <a key={c.id} href={`/academy/${path.slug}/${c.slug}`} className="card p-4 group hover:border-accent/50 transition-colors">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="chip font-mono">{c.code}</span>
                <span className="font-bold group-hover:text-accent transition-colors">{c.title}</span>
                <LevelChip level={c.level} />
                <span className="chip">{c.hours}h</span>
                <span className="ml-auto chip">{done}/4 lessons{examPassed.has(c.id) ? " · exam ✓" : ""}</span>
              </div>
              <p className="text-[13px] text-muted mt-2 leading-relaxed">{c.summary}</p>
              <div className="mt-3 h-1 rounded-full bg-surface2 border border-edge overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${progress}%`, background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }} />
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
