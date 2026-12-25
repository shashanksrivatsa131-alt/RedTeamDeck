import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { Radar } from "@/components/radar";

export const dynamic = "force-dynamic";

export const metadata = { title: "Skill Matrix" };

export default async function MatrixPage() {
  const user = await getCurrentUser();

  const [paths, completedRows, passedRows, lessonTotal] = await Promise.all([
    prisma.path.findMany({
      orderBy: { order: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        courses: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            slug: true,
            code: true,
            lessons: { orderBy: { idx: "asc" }, select: { id: true, idx: true, title: true } },
          },
        },
      },
    }),
    prisma.lessonProgress.findMany({ where: { userId: user.id, completed: true }, select: { lessonId: true } }),
    prisma.assessmentProgress.findMany({ where: { userId: user.id, passed: true }, select: { courseId: true } }),
    prisma.lesson.count(),
  ]);

  const completed = new Set(completedRows.map((r) => r.lessonId));
  const passedExams = new Set(passedRows.map((r) => r.courseId));

  const rows = paths.map((p) => {
    const totalLessons = p.courses.reduce((a, c) => a + c.lessons.length, 0);
    const doneLessons = p.courses.reduce((a, c) => a + c.lessons.filter((l) => completed.has(l.id)).length, 0);
    const examsPassed = p.courses.filter((c) => passedExams.has(c.id)).length;

    let next: { id: string; title: string; href: string; courseCode: string } | null = null;
    for (const c of p.courses) {
      for (const l of c.lessons) {
        if (!completed.has(l.id)) {
          next = { id: l.id, title: l.title, courseCode: c.code, href: `/academy/${p.slug}/${c.slug}/${l.id}` };
          break;
        }
      }
      if (next) break;
    }

    return { path: p, totalLessons, doneLessons, examsPassed, next, pct: Math.round((doneLessons / Math.max(1, totalLessons)) * 100) };
  });

  const academyDone = rows.reduce((a, r) => a + r.doneLessons, 0);
  const radarAxes = rows.map((r) => ({ label: r.path.name.split(" ")[0], value: r.pct }));

  return (
    <div className="space-y-6">
      <section className="card p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{ background: "radial-gradient(600px 200px at 15% 0%, var(--accent), transparent)" }}
        />
        <div className="flex items-center gap-2 mb-1.5">
          <LayoutGrid size={14} className="text-accent" />
          <span className="text-[10px] uppercase tracking-widest text-muted">Skill matrix</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Ten paths, level by level</h1>
        <p className="mt-2 text-muted text-[13.5px] max-w-2xl leading-relaxed">
          Academy progress mapped onto the ten learning paths. Each row is a path; each bar is one of the four
          canonical lesson levels; each block within a bar is one course, filled when that lesson is cleared.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="chip">{academyDone}/{lessonTotal} lessons cleared</span>
          <span className="chip">{Math.round((academyDone / Math.max(1, lessonTotal)) * 100)}% of the academy</span>
          <span className="chip">{rows.reduce((a, r) => a + r.examsPassed, 0)} exams passed</span>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-3">
        {rows.map((r) => (
          <div key={r.path.id} className="card p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-bold truncate">{r.path.name}</div>
                <div className="text-[12px] text-muted italic truncate">{r.path.tagline}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="chip !text-accent !border-accent/40">{r.pct}%</span>
                <span className="chip !text-[10px]">{r.examsPassed}/{r.path.courses.length} exams</span>
              </div>
            </div>

            <div className="mt-3 space-y-1.5">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-[9px] uppercase tracking-wider text-muted">L{idx}</span>
                  <div className="flex gap-1 flex-1">
                    {r.path.courses.map((c) => {
                      const lesson = c.lessons.find((l) => l.idx === idx);
                      const isDone = lesson ? completed.has(lesson.id) : false;
                      return (
                        <div
                          key={c.id}
                          className="h-2 flex-1 rounded-[3px] border border-edge bg-surface2 overflow-hidden"
                          title={`${c.code} · ${lesson?.title ?? `L${idx} (missing)`}`}
                        >
                          <div
                            className="h-full"
                            style={{
                              width: isDone ? "100%" : "0%",
                              background: "linear-gradient(90deg, var(--accent), var(--accent-2))",
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2 text-[12px] min-w-0">
              <span className="text-[9px] uppercase tracking-wider text-muted shrink-0">Next up</span>
              {r.next ? (
                <Link href={r.next.href} className="text-accent hover:underline truncate inline-flex items-center gap-1">
                  <span className="font-mono text-[11px] text-muted shrink-0">{r.next.courseCode}</span>
                  {r.next.title}
                  <ArrowRight size={11} className="shrink-0" />
                </Link>
              ) : (
                <span className="text-ok font-semibold">Path complete — every lesson cleared.</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <section className="card p-5">
        <div className="flex flex-wrap items-center gap-5">
          <div className="shrink-0">
            <Radar axes={radarAxes} size={240} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-bold tracking-tight mb-2">Skill radar</div>
            <ul className="space-y-1.5">
              {rows.map((r) => (
                <li key={r.path.id} className="flex items-center gap-2 text-[12.5px]">
                  <span className="truncate flex-1 text-muted">{r.path.name}</span>
                  <span className="tabular-nums font-semibold w-10 text-right">{r.pct}%</span>
                  <span className="w-24 h-1.5 rounded-full bg-surface2 border border-edge overflow-hidden">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${r.pct}%`, background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}
                    />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-muted leading-relaxed">
              Value = lessons cleared ÷ path total. The same radar mounts on your{" "}
              <Link href="/dashboard" className="text-accent hover:underline">
                dashboard
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <p className="text-[11px] text-muted leading-relaxed">
        Legend: <strong className="text-foreground">L1–L4</strong> are the four canonical lessons of every course
        (concepts → tooling → technique → capstone). Each block inside a bar is one course — filled when that
        course&rsquo;s lesson at that level is cleared. Blocks appear in course order, left to right.
      </p>
    </div>
  );
}
