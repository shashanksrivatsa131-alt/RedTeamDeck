import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getLab } from "@/lib/labs";
import Link from "next/link";
import { BookOpen, Building2, ShieldCheck, Zap } from "lucide-react";
import { VaptClient, type VaptPhasePublic, type VaptProgressPublic } from "@/components/vapt/vapt-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VAPT Engagement Simulator",
  description: "Run a full penetration-test engagement against a simulated company — scoping, OSINT, scanning, exploitation, privilege escalation and reporting.",
};

export default async function VaptPage() {
  const [user, rows, labMeta] = await Promise.all([
    getCurrentUser(),
    prisma.vaptPhase.findMany({ orderBy: { idx: "asc" } }),
    getLab("vapt-simulator"),
  ]);

  const progress: VaptProgressPublic[] = user
    ? (await prisma.vaptProgress.findMany({
        where: { userId: user.id },
        select: { phaseId: true, score: true, maxScore: true, passed: true },
      })) as VaptProgressPublic[]
    : [];

  // Public phase shape — the `answers` column (grader key) is never read here.
  const phases: VaptPhasePublic[] = rows.map((r) => ({
    id: r.id,
    idx: r.idx,
    title: r.title,
    brief: r.brief,
    scenario: JSON.parse(r.scenario),
    questions: JSON.parse(r.questions),
    xp: r.xp,
  }));

  const totalXp = phases.reduce((s, p) => s + p.xp, 0);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="w-9 h-9 rounded-lg border border-edge bg-surface2 grid place-items-center text-accent shrink-0">
          <Building2 size={17} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-black tracking-tight leading-tight">VAPT Engagement Simulator</h1>
          <p className="text-[12.5px] text-muted">
            A full simulated engagement against <span className="font-semibold text-foreground">Vantage Logistics Group</span> — a synthetic 350-person freight &amp; 3PL company. The complete &quot;how do you check a company for vulnerabilities&quot; workflow.
          </p>
        </div>
        <span className="ml-auto flex gap-1.5 flex-wrap">
          <span className="chip">{phases.length} phases</span>
          <span className="chip"><Zap size={11} /> {totalXp} XP</span>
        </span>
      </div>

      {/* Method strip */}
      <div className="card p-3.5 mb-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] text-muted">
          <span className="font-semibold text-foreground">The professional workflow:</span>
          {phases.map((p, i) => (
            <span key={p.id} className="inline-flex items-center gap-1">
              <span className="font-mono text-accent">{p.idx}</span> {p.title.replace(/ &.*/, "")}
              {i < phases.length - 1 && <span className="opacity-50">→</span>}
            </span>
          ))}
        </div>
      </div>

      <VaptClient phases={phases} progress={progress} />

      {/* Learn it first */}
      {labMeta && labMeta.relatedCourses.length > 0 && (
        <div className="card p-4 mt-4">
          <div className="flex items-center gap-2 flex-wrap mb-2.5">
            <BookOpen size={15} className="text-accent" />
            <span className="font-bold text-[14px]">Learn it first</span>
            <span className="text-[11.5px] text-muted">— the Academy courses behind this engagement</span>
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
        </div>
      )}

      <div className="card p-3.5 mt-4 flex items-start gap-2.5">
        <ShieldCheck size={14} className="text-info shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-muted leading-relaxed">
          <span className="font-semibold text-foreground">How it works —</span> Vantage Logistics is a fictional
          company inside the simulation engine; every artifact (SOW, nmap output, breach dumps, Active Directory data)
          is synthetic and safe. Your decisions are graded server-side against professional methodology — the grader
          key never reaches your browser. Compare the chain you build here with the real-world case files in the{" "}
          <Link href="/intel" className="text-accent hover:underline">Intel Center</Link>: Colonial Pipeline, Change
          Healthcare and the Snowflake campaign all fell to Phase-2/3-level findings.
        </p>
      </div>
    </div>
  );
}
