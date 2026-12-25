import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ArrowLeft, Monitor, Radar, Terminal, Users } from "lucide-react";
import { LevelChip, MD } from "@/components/md";
import { MachineClient, type PublicStage } from "@/components/ctf/machine-client";
import { ArenaNotes } from "@/components/ctf/notes";

type StageRow = { stage: number; name: string; prompt: string; flag: string; hint: string };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = await prisma.ctfMachine.findUnique({ where: { slug }, select: { name: true } });
  return { title: m ? `Machine · ${m.name}` : "Machine" };
}

export default async function MachinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();

  // PUBLIC fields only — writeup stays out; stage flags are stripped below
  // before anything crosses the server/client boundary.
  const machine = await prisma.ctfMachine.findUnique({
    where: { slug },
    select: {
      slug: true,
      name: true,
      difficulty: true,
      points: true,
      os: true,
      brief: true,
      attackPath: true,
      stages: true,
      solves: true,
    },
  });
  if (!machine) notFound();

  const stageRows = user
    ? await prisma.machineStageSolve.findMany({
        where: { userId: user.id, machineSlug: slug },
        select: { stageIdx: true },
      })
    : [];
  const note = user
    ? await prisma.note.findUnique({
        where: { userId_refType_refId: { userId: user.id, refType: "machine", refId: slug } },
      })
    : null;

  // stage flags are dropped here — the client only ever sees {stage, name, prompt, hint}
  const stages: PublicStage[] = (JSON.parse(machine.stages) as StageRow[]).map((s) => ({
    stage: s.stage,
    name: s.name,
    prompt: s.prompt,
    hint: s.hint,
  }));

  const OsIcon = machine.os === "Windows" ? Monitor : Terminal;

  return (
    <div>
      <Link href="/ctf" className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> CTF Arena
      </Link>

      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="w-9 h-9 rounded-lg border border-edge bg-surface2 flex items-center justify-center text-accent shrink-0">
            <OsIcon size={16} />
          </span>
          <h1 className="text-2xl font-black tracking-tight">{machine.name}</h1>
          <span className="chip">{machine.os}</span>
          <LevelChip level={machine.difficulty} />
          <span className="ml-auto flex gap-1.5">
            <span className="chip font-mono">{machine.points} pts</span>
            <span className="chip">
              <Users size={11} /> {machine.solves} solves
            </span>
          </span>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="card p-4">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-2">Brief</div>
          <p className="text-[13.5px] leading-relaxed">{machine.brief}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2">
            <Radar size={12} /> Attack path
          </div>
          <div className="prose-red text-[13.5px]">
            <MD text={machine.attackPath} />
          </div>
        </div>
      </div>

      <MachineClient
        slug={machine.slug}
        name={machine.name}
        points={machine.points}
        stages={stages}
        solvedStages={stageRows.map((r) => r.stageIdx)}
      />

      <div className="mt-3">
        <ArenaNotes refType="machine" refId={machine.slug} initial={note?.body ?? ""} />
      </div>
    </div>
  );
}
