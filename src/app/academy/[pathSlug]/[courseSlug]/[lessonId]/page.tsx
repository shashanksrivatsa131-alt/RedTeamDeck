import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { WorkspaceClient, type WorkspaceLesson } from "@/components/workspace-client";

export default async function LessonWorkspace({
  params,
}: {
  params: Promise<{ pathSlug: string; courseSlug: string; lessonId: string }>;
}) {
  const { pathSlug, courseSlug, lessonId } = await params;
  const user = await getCurrentUser();
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      course: { include: { path: true, lessons: { orderBy: { idx: "asc" }, select: { id: true, title: true, idx: true } } } },
    },
  });
  if (!lesson || lesson.course.slug !== courseSlug || lesson.course.path.slug !== pathSlug) notFound();

  const idx = lesson.course.lessons.findIndex((l) => l.id === lesson.id);
  const prev = idx > 0 ? lesson.course.lessons[idx - 1] : null;
  const next = idx < lesson.course.lessons.length - 1 ? lesson.course.lessons[idx + 1] : null;

  const progress = user
    ? await prisma.lessonProgress.findUnique({ where: { id: `${user.id}:${lesson.id}` } })
    : null;
  const note = user
    ? await prisma.note.findFirst({ where: { userId: user.id, refType: "lesson", refId: lesson.id } })
    : null;

  // NOTE: `answer` and `hints` are intentionally NOT sent to the client.
  const publicLesson: WorkspaceLesson = {
    id: lesson.id,
    idx: lesson.idx,
    title: lesson.title,
    brief: lesson.brief,
    theory: JSON.parse(lesson.theory),
    task: JSON.parse(lesson.task),
    guidewalk: JSON.parse(lesson.guidewalk),
    xp: lesson.xp,
    minutes: lesson.minutes,
  };

  return (
    <WorkspaceClient
      lesson={publicLesson}
      course={{ slug: lesson.course.slug, title: lesson.course.title, pathSlug: lesson.course.path.slug, pathName: lesson.course.path.name }}
      prev={prev ? { id: prev.id, title: prev.title, idx: prev.idx } : null}
      next={next ? { id: next.id, title: next.title, idx: next.idx } : null}
      state={{
        completed: progress?.completed ?? false,
        mode: (progress?.mode ?? "standard") as "guided" | "standard" | "pro",
        hintsUsed: progress?.hintsUsed ?? 0,
        attempts: progress?.attempts ?? 0,
        xpAwarded: progress?.xpAwarded ?? 0,
      }}
      note={note?.body ?? ""}
    />
  );
}
