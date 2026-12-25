import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getLabsForCourse } from "@/lib/labs";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Circle, FileCheck2, FlaskConical, ArrowUpRight } from "lucide-react";
import { LevelChip } from "@/components/md";

export default async function CoursePage({ params }: { params: Promise<{ pathSlug: string; courseSlug: string }> }) {
  const { pathSlug, courseSlug } = await params;
  const user = await getCurrentUser();
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: {
      path: true,
      lessons: { orderBy: { idx: "asc" } },
      assessment: true,
    },
  });
  if (!course || course.path.slug !== pathSlug) notFound();

  // labs that drill the skills this course teaches (learn -> train cross-link)
  const labs = await getLabsForCourse(course.slug);

  let completed = new Set<string>();
  let hintsUsed = new Map<string, number>();
  let exam = null;
  if (user) {
    const rows = await prisma.lessonProgress.findMany({
      where: { userId: user.id, lessonId: { in: course.lessons.map((l) => l.id) } },
    });
    completed = new Set(rows.filter((r) => r.completed).map((r) => r.lessonId));
    hintsUsed = new Map(rows.map((r) => [r.lessonId, r.hintsUsed]));
    exam = await prisma.assessmentProgress.findFirst({ where: { userId: user.id, courseId: course.id } });
  }

  const doneCount = course.lessons.filter((l) => completed.has(l.id)).length + (exam?.passed ? 1 : 0);

  return (
    <div>
      <Link href={`/academy/${pathSlug}`} className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> {course.path.name}
      </Link>

      <div className="mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="chip font-mono">{course.code}</span>
          <h1 className="text-2xl font-black tracking-tight">{course.title}</h1>
          <LevelChip level={course.level} />
          <span className="chip">{course.hours}h</span>
          <span className="chip ml-auto">{doneCount}/5 units complete</span>
        </div>
        <p className="text-muted text-[13.5px] mt-2 max-w-3xl leading-relaxed">{course.summary}</p>
      </div>

      <div className="space-y-2.5">
        {course.lessons.map((l) => {
          const done = completed.has(l.id);
          const hints = hintsUsed.get(l.id) ?? 0;
          return (
            <Link
              key={l.id}
              href={`/academy/${pathSlug}/${courseSlug}/${l.id}`}
              className={`card p-4 group hover:border-accent/50 transition-colors ${done ? "border-ok/30" : ""}`}
            >
              <div className="flex items-center gap-3 flex-wrap">
                {done ? <CheckCircle2 size={17} className="text-ok shrink-0" /> : <Circle size={17} className="text-muted shrink-0" />}
                <span className="chip font-mono !px-1.5">{l.idx}</span>
                <span className="font-bold group-hover:text-accent transition-colors">{l.title}</span>
                <span className="ml-auto flex gap-1.5">
                  <span className="chip">{l.minutes} min</span>
                  <span className="chip">{l.xp} XP</span>
                  {hints > 0 && <span className="chip text-warn">{hints} hints</span>}
                </span>
              </div>
              <p className="text-[13px] text-muted mt-2 leading-relaxed">{l.brief}</p>
            </Link>
          );
        })}

        <Link
          href={`/academy/${pathSlug}/${courseSlug}/assessment`}
          className={`card p-4 group hover:border-accent/50 transition-colors ${exam?.passed ? "border-ok/30" : ""}`}
        >
          <div className="flex items-center gap-3 flex-wrap">
            <FileCheck2 size={17} className={exam?.passed ? "text-ok" : "text-info"} />
            <span className="font-bold group-hover:text-accent transition-colors">{course.assessment?.title ?? "Certification Check"}</span>
            {exam?.passed ? (
              <span className="chip text-ok border-ok/40 ml-auto">PASSED · {exam.score}/5</span>
            ) : exam ? (
              <span className="chip text-warn border-warn/40 ml-auto">attempted · {exam.score}/5</span>
            ) : (
              <span className="chip ml-auto">{course.assessment?.xp ?? 150} XP</span>
            )}
          </div>
          <p className="text-[13px] text-muted mt-2 leading-relaxed">
            Five questions on everything this course taught. Pass mark is {course.assessment?.passScore ?? 4}/5.
          </p>
        </Link>
      </div>
      {/* Train it in the labs — every course maps to the practical modules that drill it */}
      {labs.length > 0 && (
        <section className="card p-4 mt-5 border-accent/25">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <FlaskConical size={15} className="text-accent" />
            <span className="font-bold text-[14px]">Train it in these labs</span>
            <span className="chip !py-0 !text-[9.5px] ml-auto">{labs.length} practical module{labs.length > 1 ? "s" : ""}</span>
          </div>
          <p className="text-[12.5px] text-muted leading-relaxed mb-3">
            The theory you just learned is drilled hands-on in these training labs — every answer is graded server-side.
          </p>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {labs.map((lab) => (
              <Link
                key={lab.slug}
                href={lab.href}
                className="rounded-lg border border-edge bg-surface2 p-3 hover:border-accent/50 transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[13px] group-hover:text-accent transition-colors">{lab.name}</span>
                  <span className="chip !py-0 !text-[9px] ml-auto capitalize">{lab.moduleType === "arena" ? "CTF" : lab.moduleType}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {lab.skills.slice(0, 3).map((s) => (
                    <span key={s} className="chip !text-[9.5px]">{s}</span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-accent mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  Enter the lab <ArrowUpRight size={11} />
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-edge text-[11.5px] text-muted">
            Prefer the full catalog? <Link href="/labs" className="text-accent hover:underline">Open the Training Labs hub →</Link>
          </div>
        </section>
      )}
    </div>
  );
}
