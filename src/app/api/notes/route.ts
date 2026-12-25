import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const body = await req.json().catch(() => null);
  const refType = String(body?.refType ?? "");
  const refId = String(body?.refId ?? "");
  const noteBody = String(body?.body ?? "").slice(0, 4000);
  if (!["lesson", "ctf", "machine", "bounty"].includes(refType) || !refId) {
    return NextResponse.json({ error: "Bad note reference." }, { status: 400 });
  }
  await prisma.note.upsert({
    where: { userId_refType_refId: { userId: user.id, refType, refId } },
    create: { userId: user.id, refType, refId, body: noteBody },
    update: { body: noteBody },
  });
  return NextResponse.json({ ok: true });
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  const url = new URL(req.url);
  const refType = url.searchParams.get("refType") ?? "";
  const refId = url.searchParams.get("refId") ?? "";
  const note = await prisma.note.findUnique({
    where: { userId_refType_refId: { userId: user.id, refType, refId } },
  });
  return NextResponse.json({ body: note?.body ?? "" });
}
