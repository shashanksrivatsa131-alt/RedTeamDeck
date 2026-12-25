import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

function pct(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export default async function AcademyPage() {
  const user = await getCurrentUser();
  const [paths, courseCount, lessonCount, examCount] = await Promise.all([
    prisma.path.findMany({ orderBy: { order: "asc" }, include: { courses: { orderBy: { order: "asc" }, select: { id: true } } } }),
    prisma.course.count(),
    prisma.lesson.count(),
    prisma.assessment.count(),
  ]);

  let doneByPath = new Map<number, number>();
  if (user) {
    const rows = await prisma.lessonProgress.findMany({
      where: { userId: user.id, completed: true },
      select: { lessonId: true },
    });
    const doneIds = new Set(rows.map((r) => r.lessonId));
    const lessons = await prisma.lesson.findMany({
      select: { id: true, courseId: true, course: { select: { pathId: true } } },
    });
    doneByPath = lessons.reduce((acc, l) => {
      if (doneIds.has(l.id)) acc.set(l.course.pathId, (acc.get(l.course.pathId) ?? 0) + 1);
      return acc;
    }, new Map());
  }

  const totalDone = user ? [...doneByPath.values()].reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="space-y-6">
      <div className="card p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ background: "radial-gradient(500px 180px at 15% 0%, var(--accent), transparent)" }} />
        <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">OffSec Academy</div>
        <h1 className="text-2xl font-black tracking-tight">Twelve roads into the craft</h1>
        <p className="mt-2 text-muted text-[13.5px] max-w-2xl leading-relaxed">
          {courseCount} courses · {lessonCount} canonical lessons · {examCount} assessments. Every lesson teaches,
          demonstrates, then asks you to derive the answer yourself — graded server-side, three difficulty modes,
          hints on demand.
        </p>
        {user && (
          <div className="mt-4 flex items-center gap-3 text-[13px]">
            <span className="chip">{totalDone}/{lessonCount} lessons cleared</span>
            <span className="chip">{pct(totalDone, lessonCount)}% of the academy</span>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {paths.map((p) => {
          const total = p.courses.length * 4; // 4 canonical lessons per course
          const done = doneByPath.get(p.id) ?? 0;
          const progress = pct(done, total);
          return (
            <a key={p.id} href={`/academy/${p.slug}`} className="card p-5 group hover:border-accent/50 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold group-hover:text-accent transition-colors">{p.name}</div>
                  <div className="text-[12px] text-muted italic mt-0.5">{p.tagline}</div>
                </div>
                <span className="chip shrink-0">{p.courses.length} courses</span>
              </div>
              <p className="text-[13px] text-muted leading-relaxed mt-2.5">{p.description}</p>
              <div className="mt-3.5 flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-surface2 border border-edge overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${progress}%`, background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }} />
                </div>
                <span className="text-[11px] text-muted tabular-nums w-9 text-right">{progress}%</span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
