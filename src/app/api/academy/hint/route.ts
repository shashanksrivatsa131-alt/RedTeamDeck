import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const body = await req.json().catch(() => null);
  const lessonId = String(body?.lessonId ?? "");
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) return NextResponse.json({ error: "Unknown lesson." }, { status: 404 });

  const id = `${user.id}:${lessonId}`;
  const existing = await prisma.lessonProgress.findUnique({ where: { id } });
  if (existing?.mode === "pro") return NextResponse.json({ error: "Pro mode has no hints." }, { status: 400 });

  const used = existing?.hintsUsed ?? 0;
  const hints = JSON.parse(lesson.hints) as string[];
  if (used >= hints.length) return NextResponse.json({ error: "All hints unlocked." }, { status: 400 });

  await prisma.lessonProgress.upsert({
    where: { id },
    create: { id, userId: user.id, lessonId, hintsUsed: used + 1 },
    update: { hintsUsed: used + 1 },
  });
  return NextResponse.json({ hint: hints[used], unlocked: used + 1 });
}
