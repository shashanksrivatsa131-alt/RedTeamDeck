import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();

  const [rows, programs] = await Promise.all([
    prisma.bountyReport.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.bountyProgram.findMany({ select: { slug: true, name: true } }),
  ]);
  const nameBySlug = new Map(programs.map((p) => [p.slug, p.name]));

  const stats = {
    total: rows.length,
    valid: rows.filter((r) => r.status === "triaged-valid").length,
    duplicate: rows.filter((r) => r.status === "duplicate").length,
    outOfScope: rows.filter((r) => r.status === "out-of-scope").length,
    needsRevision: rows.filter((r) => r.status === "needs-revision").length,
    totalReward: rows.reduce((sum, r) => sum + r.reward, 0),
  };

  return NextResponse.json({
    stats,
    reports: rows.map((r) => ({
      id: r.id,
      programSlug: r.programSlug,
      programName: nameBySlug.get(r.programSlug) ?? r.programSlug,
      bugType: r.submittedType,
      endpoint: r.endpoint,
      vector: r.vector,
      description: r.description,
      status: r.status,
      triageReason: r.triageReason,
      reward: r.reward,
      xpAwarded: r.xpAwarded,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}
