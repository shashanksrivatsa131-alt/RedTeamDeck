import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

/** POST /api/exam/start { slug } → { attemptId }
 *  Creates an attempt for the logged-in user. The question payload itself is
 *  served by the session PAGE (server component) — answers never cross this API. */
export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const slug = String(body?.slug ?? "");
  const exam = await prisma.exam.findUnique({ where: { slug } });
  if (!exam) return NextResponse.json({ error: "Unknown exam." }, { status: 404 });

  // one live (unsubmitted) attempt at a time per exam — resume instead of duplicating
  const existing = await prisma.examAttempt.findFirst({
    where: { userId: user.id, examSlug: slug, submittedAt: null },
    orderBy: { startedAt: "desc" },
  });
  if (existing) {
    if (existing.endsAt < new Date()) {
      return NextResponse.json({ error: "Your previous attempt expired — submit or discard it first." }, { status: 409 });
    }
    return NextResponse.json({ attemptId: existing.id, resumed: true });
  }

  const attempt = await prisma.examAttempt.create({
    data: {
      userId: user.id,
      examSlug: slug,
      endsAt: new Date(Date.now() + exam.durationMin * 60_000),
    },
  });
  return NextResponse.json({ attemptId: attempt.id, resumed: false });
}
