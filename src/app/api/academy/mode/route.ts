import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const MODES = ["guided", "standard", "pro"] as const;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const body = await req.json().catch(() => null);
  const lessonId = String(body?.lessonId ?? "");
  const mode = String(body?.mode ?? "");
  if (!lessonId || !MODES.includes(mode as any)) {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const id = `${user.id}:${lessonId}`;
  await prisma.lessonProgress.upsert({
    where: { id },
    create: { id, userId: user.id, lessonId, mode },
    update: { mode },
  });
  return NextResponse.json({ ok: true, mode });
}
