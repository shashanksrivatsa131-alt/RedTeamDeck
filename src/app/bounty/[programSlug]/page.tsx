import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ArrowLeft, Ban, BookOpen, DollarSign, ShieldCheck, Target } from "lucide-react";
import { MD } from "@/components/md";
import { CvssCalculator } from "@/components/bounty/cvss-calculator";
import { ProgramWorkbench, type ReportRow } from "@/components/bounty/program-workbench";

export const dynamic = "force-dynamic";

type ScopeSpec = { inScope: { target: string; notes: string }[]; outOfScope: { target: string; reason: string }[] };
type RewardsSpec = { low: string; medium: string; high: string; critical: string };

export async function generateMetadata({ params }: { params: Promise<{ programSlug: string }> }): Promise<Metadata> {
  const { programSlug } = await params;
  const program = await prisma.bountyProgram.findUnique({ where: { slug: programSlug }, select: { name: true } });
  return { title: program ? `Bounty · ${program.name}` : "Bug Bounty" };
}

export default async function ProgramPage({ params }: { params: Promise<{ programSlug: string }> }) {
  const { programSlug } = await params;

  // PUBLIC fields only — planted bug rows (disposition/evidence/reward) are
  // never selected here; the triage engine reads them server-side in the API.
  const program = await prisma.bountyProgram.findUnique({ where: { slug: programSlug } });
  if (!program) notFound();

  const scope = JSON.parse(program.scope) as ScopeSpec;
  const rewards = JSON.parse(program.rewards) as RewardsSpec;

  const user = await getCurrentUser();
  const rows = user
    ? await prisma.bountyReport.findMany({
        where: { userId: user.id, programSlug },
        orderBy: { createdAt: "desc" },
      })
    : [];
  const initialReports: ReportRow[] = rows.map((r) => ({
    id: r.id,
    bugType: r.submittedType,
    endpoint: r.endpoint,
    status: r.status,
    triageReason: r.triageReason,
    reward: r.reward,
    createdAt: r.createdAt.toISOString(),
  }));

  const rewardRows: { label: string; value: string; cls: string }[] = [
    { label: "low", value: rewards.low, cls: "text-info border-info/40" },
    { label: "medium", value: rewards.medium, cls: "text-warn border-warn/40" },
    { label: "high", value: rewards.high, cls: "text-accent border-accent/40" },
    { label: "critical", value: rewards.critical, cls: "text-[#b00b69] border-[#b00b69]/40" },
  ];

  return (
    <div>
      <Link href="/bounty" className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> Bug Bounty Hub
      </Link>

      <div className="mb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-black tracking-tight">{program.name}</h1>
          <span className="chip">
            <Target size={11} /> {scope.inScope.length} in-scope targets
          </span>
          <span className="chip text-accent border-accent/30">
            <Ban size={11} /> {scope.outOfScope.length} excluded
          </span>
          <span className="chip ml-auto">
            <DollarSign size={11} /> {rewards.critical} top band
          </span>
        </div>
        <div className="text-[12px] text-muted mt-1">{program.vendor}</div>
        <p className="text-muted text-[13.5px] mt-2 max-w-3xl leading-relaxed">{program.brief}</p>
      </div>

      <div className="space-y-3">
        {/* Collapsible calculator — score before you submit */}
        <CvssCalculator collapsible defaultOpen={false} />

        {/* Policy */}
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2">
            <BookOpen size={12} /> Disclosure policy
          </div>
          <div className="prose-red text-[13.5px]">
            <MD text={program.policy} />
          </div>
        </div>

        {/* Scope + rewards */}
        <div className="workspace-grid gap-3">
          <div className="card p-4 min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5">
              <ShieldCheck size={12} /> Scope — authorized targets
            </div>
            <ul className="space-y-2">
              {scope.inScope.map((s) => (
                <li key={s.target} className="rounded-lg border border-ok/25 bg-ok/5 px-3 py-2">
                  <div className="font-mono text-[12px]">{s.target}</div>
                  <div className="text-[12px] text-muted mt-0.5 leading-relaxed">{s.notes}</div>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-lg border border-accent/30 bg-accentsoft px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-accent font-bold mb-2">
                <Ban size={12} /> Excluded — do not hunt these
              </div>
              <ul className="space-y-2">
                {scope.outOfScope.map((s) => (
                  <li key={s.target}>
                    <div className="font-mono text-[12px]">{s.target}</div>
                    <div className="text-[12px] text-muted mt-0.5 leading-relaxed">{s.reason}</div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card p-4 min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5">
              <DollarSign size={12} /> Reward table
            </div>
            <table className="w-full text-[13px]">
              <tbody>
                {rewardRows.map((r) => (
                  <tr key={r.label} className="border-b border-edge last:border-0">
                    <td className="py-2 pr-2">
                      <span className={`chip font-semibold ${r.cls}`}>{r.label}</span>
                    </td>
                    <td className="py-2 text-right font-mono text-[12.5px]">{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[12px] text-muted mt-3 leading-relaxed">
              Rewards are simulated. Final figures follow triage — severity, quality of evidence and safe-harbor
              compliance all weigh in.
            </p>
          </div>
        </div>

        {/* Target explorer + submission form + my reports */}
        <ProgramWorkbench
          programSlug={program.slug}
          programName={program.name}
          initialReports={initialReports}
        />
      </div>
    </div>
  );
}
