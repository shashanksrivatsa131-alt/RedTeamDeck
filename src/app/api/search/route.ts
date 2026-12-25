import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/** Public catalog for the Cmd+K palette. No flags, answers or secrets ever leave this endpoint. */
export async function GET() {
  const [courses, challenges, machines, programs, exams, intelCases] = await Promise.all([
    prisma.course.findMany({
      select: { slug: true, code: true, title: true, path: { select: { slug: true, name: true } } },
      orderBy: { order: "asc" },
    }),
    prisma.ctfChallenge.findMany({ select: { slug: true, title: true, category: true, points: true }, orderBy: { order: "asc" } }),
    prisma.ctfMachine.findMany({ select: { slug: true, name: true, os: true, difficulty: true }, orderBy: { order: "asc" } }),
    prisma.bountyProgram.findMany({ select: { slug: true, name: true, vendor: true }, orderBy: { order: "asc" } }),
    prisma.exam.findMany({ select: { slug: true, name: true, cert: true, level: true }, orderBy: { order: "asc" } }),
    prisma.intelCase.findMany({ select: { slug: true, company: true, title: true, year: true, sector: true }, orderBy: { order: "asc" } }),
  ]);

  const hits = [
    {
      kind: "surface",
      href: "/council",
      label: "AI Model Council",
      sub: "10 frontier models · council / round table / duel",
    },
    ...courses.map((c) => ({
      kind: "course",
      href: `/academy/${c.path.slug}/${c.slug}`,
      label: `${c.code} — ${c.title}`,
      sub: c.path.name,
    })),
    ...exams.map((e) => ({
      kind: "certification",
      href: `/exam/${e.slug}`,
      label: e.name,
      sub: e.cert,
    })),
    ...challenges.map((c) => ({
      kind: c.category,
      href: `/ctf/challenge/${c.slug}`,
      label: c.title,
      sub: `${c.points} pts`,
    })),
    ...machines.map((m) => ({
      kind: "machine",
      href: `/ctf/machine/${m.slug}`,
      label: m.name,
      sub: `${m.os} · ${m.difficulty}`,
    })),
    ...programs.map((p) => ({
      kind: "program",
      href: `/bounty/${p.slug}`,
      label: p.name,
      sub: p.vendor,
    })),
    ...intelCases.map((c) => ({
      kind: "case file",
      href: `/intel/${c.slug}`,
      label: `${c.company} ${c.year} — ${c.title}`,
      sub: c.sector,
    })),
  ];

  return NextResponse.json({ hits });
}
