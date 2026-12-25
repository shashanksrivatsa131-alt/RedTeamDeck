import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getLab } from "@/lib/labs";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  Binary, BookOpen, CheckCircle2, EyeOff, FileCode2, Mail, Radar, Repeat, ShieldCheck, Terminal, Zap,
} from "lucide-react";
import { TerminalClient } from "@/components/workbench/terminal-client";
import { BinaryClient } from "@/components/workbench/binary-client";
import { RepeaterClient } from "@/components/workbench/repeater-client";
import { PatcherClient } from "@/components/workbench/patcher-client";
import { OpsecClient } from "@/components/workbench/opsec-client";
import { PurpleClient } from "@/components/workbench/purple-client";
import { SocengClient } from "@/components/workbench/soceng-client";
import type { WorkbenchTaskPublic } from "@/components/workbench/clients-props";

const ICONS: Record<string, typeof Terminal> = {
  Terminal, Repeat, FileCode2, EyeOff, Radar, Mail, Binary,
};

function renderClient(slug: string, tasks: WorkbenchTaskPublic[]) {
  switch (slug) {
    case "terminal": return <TerminalClient tasks={tasks} />;
    case "repeater": return <RepeaterClient tasks={tasks} />;
    case "patcher": return <PatcherClient tasks={tasks} />;
    case "opsec": return <OpsecClient tasks={tasks} />;
    case "purple": return <PurpleClient tasks={tasks} />;
    case "soceng": return <SocengClient tasks={tasks} />;
    case "binary": return <BinaryClient tasks={tasks} />;
    default: return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const wb = await prisma.workbench.findUnique({ where: { slug } });
  return { title: wb?.name ?? "Workbench" };
}

export default async function WorkbenchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const wb = await prisma.workbench.findUnique({ where: { slug } });
  if (!wb) notFound();

  const rows = await prisma.workbenchTask.findMany({
    where: { workbenchSlug: slug },
    orderBy: { idx: "asc" },
  });
  const solves = user
    ? await prisma.workbenchSolve.findMany({
        where: { userId: user.id, taskId: { in: rows.map((r) => r.id) } },
      })
    : [];
  const solvedSet = new Set(solves.map((s) => s.taskId));

  // Public task shape — `check` (the grader spec) is never read or sent to the client.
  const tasks: WorkbenchTaskPublic[] = rows.map((r) => ({
    id: r.id,
    idx: r.idx,
    title: r.title,
    brief: r.brief,
    xp: r.xp,
    setup: JSON.parse(r.setup),
    solved: solvedSet.has(r.id),
    hints: JSON.parse(r.hints || "[]"),
  }));

  const Icon = ICONS[wb.icon] ?? Terminal;
  const totalXp = tasks.reduce((s, t) => s + t.xp, 0);
  const solvedCount = tasks.filter((t) => t.solved).length;

  // learn-first panel: the Academy courses that teach the theory this workbench drills
  const labMeta = await getLab(slug);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="w-9 h-9 rounded-lg border border-edge bg-surface2 flex items-center justify-center text-accent shrink-0">
          <Icon size={17} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-black tracking-tight leading-tight">{wb.name}</h1>
          <p className="text-[12.5px] text-muted">{wb.tagline}</p>
        </div>
        <span className="ml-auto flex gap-1.5 flex-wrap">
          <span className="chip">{tasks.length} tasks</span>
          <span className="chip">
            <Zap size={11} /> {totalXp} XP
          </span>
          {user && (
            <span className={`chip ${solvedCount ? "text-ok border-ok/40" : ""}`}>
              <CheckCircle2 size={11} /> {solvedCount}/{tasks.length} solved
            </span>
          )}
        </span>
      </div>

      {/* Task rail */}
      <div className="card p-3 mb-4">
        <div className="text-[10px] uppercase tracking-widest text-muted mb-2.5">Task rail</div>
        <div className="flex flex-wrap gap-1.5">
          {tasks.map((t) => (
            <span key={t.id} className={`chip ${t.solved ? "text-ok border-ok/40" : ""}`}>
              {t.solved ? <CheckCircle2 size={11} /> : <span className="font-mono">{t.idx}</span>}
              {t.title}
              <span className="opacity-70">{t.xp} XP</span>
            </span>
          ))}
          {tasks.length === 0 && <span className="text-[12px] text-muted">No tasks staged yet.</span>}
        </div>
      </div>

      {/* Workbench UI */}
      {renderClient(slug, tasks)}

      {/* Learn it first — train ↔ learn cross-link */}
      {labMeta && labMeta.relatedCourses.length > 0 && (
        <div className="card p-4 mt-4">
          <div className="flex items-center gap-2 flex-wrap mb-2.5">
            <BookOpen size={15} className="text-accent" />
            <span className="font-bold text-[14px]">Learn it first</span>
            <span className="text-[11.5px] text-muted">— the Academy courses behind this lab</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {labMeta.relatedCourses.map((c) =>
              c.href ? (
                <Link
                  key={c.slug}
                  href={c.href}
                  className="rounded-lg border border-edge bg-surface2 px-3 py-2 hover:border-accent/50 transition-colors group"
                  title={c.title}
                >
                  <span className="font-mono text-[11px] text-accent">{c.code}</span>
                  <span className="text-[12px] ml-1.5 group-hover:text-accent transition-colors">{c.title}</span>
                </Link>
              ) : null
            )}
          </div>
          <div className="mt-3 pt-2.5 border-t border-edge flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
            <span>Skills this lab drills:</span>
            <span className="flex flex-wrap gap-1">
              {labMeta.skills.slice(0, 5).map((s) => <span key={s} className="chip !text-[9.5px]">{s}</span>)}
            </span>
            <Link href="/labs" className="text-accent hover:underline ml-auto">All training labs →</Link>
          </div>
        </div>
      )}

      {/* How it works */}
      <div className="card p-3.5 mt-4 flex items-start gap-2.5">
        <ShieldCheck size={14} className="text-info shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-muted leading-relaxed">
          <span className="font-semibold text-foreground">How it works —</span> every command, request and
          answer is graded server-side against task specs that never leave the database. Nothing sensitive
          ships to the browser.
        </p>
      </div>
    </div>
  );
}
