import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { AssessmentClient } from "@/components/assessment-client";

export default async function AssessmentPage({
  params,
}: {
  params: Promise<{ pathSlug: string; courseSlug: string }>;
}) {
  const { pathSlug, courseSlug } = await params;
  const user = await getCurrentUser();
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: { path: true, assessment: true },
  });
  if (!course?.assessment || course.path.slug !== pathSlug) notFound();

  const attempt = user
    ? await prisma.assessmentProgress.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
      })
    : null;

  return (
    <AssessmentClient
      courseId={course.id}
      courseCode={course.code}
      courseSlug={course.slug}
      courseTitle={course.title}
      pathSlug={pathSlug}
      title={course.assessment.title}
      questions={JSON.parse(course.assessment.questions)}
      passScore={course.assessment.passScore}
      xp={course.assessment.xp}
      lastAttempt={attempt ? { score: attempt.score, passed: attempt.passed } : null}
    />
  );
}
