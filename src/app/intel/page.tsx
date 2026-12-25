import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  ArrowRight, Bot, Calendar, Crosshair, Database, ExternalLink, Newspaper, RefreshCw, ShieldAlert, Zap,
} from "lucide-react";
import { LevelChip } from "@/components/md";
import { IntelSyncPanel } from "@/components/intel/sync-panel";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Real-World Intel Center",
  description: "How attackers actually got in — documented breach case files with full attack paths, MITRE ATT&CK mappings, real sources, plus an AI analyst with live internet search.",
};

const SEV_STYLE: Record<string, string> = {
  critical: "text-danger border-danger/40 bg-danger/10",
  high: "text-warn border-warn/40 bg-warn/10",
  medium: "text-info border-info/40 bg-info/10",
  low: "text-muted border-edge",
};

const CAT_LABEL: Record<string, string> = {
  breach: "Breach",
  cve: "Vulnerability",
  report: "Research",
  tooling: "Tooling",
};

export default async function IntelHub() {
  const [cases, bulletins, user] = await Promise.all([
    prisma.intelCase.findMany({ orderBy: { order: "asc" } }),
    prisma.intelBulletin.findMany({ orderBy: { syncedAt: "desc" }, take: 8 }),
    getCurrentUser(),
  ]);
  const solved = user
    ? new Set(
        (await prisma.intelQuizSolve.findMany({ where: { userId: user.id }, select: { caseSlug: true } })).map((s) => s.caseSlug)
      )
    : new Set<string>();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="w-9 h-9 rounded-lg border border-edge bg-surface2 grid place-items-center text-accent shrink-0">
          <Newspaper size={17} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-black tracking-tight leading-tight">Real-World Intel Center</h1>
          <p className="text-[12.5px] text-muted">How attackers actually got in — from published, verifiable reporting.</p>
        </div>
        <span className="ml-auto flex gap-1.5 flex-wrap">
          <span className="chip">{cases.length} case files</span>
          <span className="chip"><Zap size={11} /> {cases.length * 60} XP</span>
        </span>
      </div>

      {/* AI agent banner */}
      <div className="card p-4 mb-4 border-accent/30 bg-gradient-to-r from-accent/10 via-transparent to-transparent">
        <div className="flex items-start gap-3 flex-wrap">
          <span className="w-9 h-9 rounded-lg bg-accentsoft text-accent grid place-items-center shrink-0">
            <Bot size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-bold text-[14px]">AI Intel Analyst — live internet research</div>
            <p className="text-[12.5px] text-muted leading-relaxed mt-0.5">
              Ask the agent how any real company was breached, what&apos;s newly exploited, or what a threat group is up
              to — it searches the live internet and answers with cited sources. Run an intel sync to pull the latest
              public reports straight into this hub, so the range stays current with the real world.
            </p>
          </div>
          <Link
            href="/intel/agent"
            className="btn-primary shrink-0"
          >
            <Bot size={14} /> Open the analyst
          </Link>
        </div>
      </div>

      {/* Live bulletins */}
      <IntelSyncPanel initial={bulletins.map((b) => ({
        url: b.url, title: b.title, summary: b.summary, source: b.source, category: b.category, severity: b.severity,
      }))} />

      {/* Case files */}
      <div className="mt-6">
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <Crosshair size={15} className="text-accent" />
          <h2 className="text-[15px] font-black tracking-tight">Breach case files — the published record</h2>
          <span className="text-[11.5px] text-muted">every case: timeline · attack path · ATT&amp;CK · impact · detection lessons · real sources · graded quiz</span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {cases.map((c) => {
            const tags: string[] = JSON.parse(c.tags);
            const path = JSON.parse(c.attackPath) as { attackId: string }[];
            return (
              <Link
                key={c.slug}
                href={`/intel/${c.slug}`}
                className="card p-4 group relative hover:border-accent/50 transition-colors"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-[14px] group-hover:text-accent transition-colors">{c.company}</span>
                  <span className="chip !py-0 !text-[9.5px]">{c.year}</span>
                  <span className={`chip !py-0 !text-[9.5px] ${SEV_STYLE[c.severity] ?? ""}`}>{c.severity}</span>
                  {solved.has(c.slug) && (
                    <span className="chip !py-0 !text-[9.5px] text-ok border-ok/40">reviewed ✓</span>
                  )}
                  <span className="ml-auto chip !py-0 !text-[9.5px] opacity-80">+{60} XP</span>
                </div>
                <div className="text-[12.5px] text-accent/90 font-semibold mt-1">{c.title}</div>
                <p className="text-[12px] text-muted leading-relaxed mt-1.5 line-clamp-3">{c.summary}</p>
                <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                  <span className="chip !py-0 !text-[9.5px]"><ShieldAlert size={10} className="inline" /> {c.actor.split("/")[0].trim()}</span>
                  <span className="chip !py-0 !text-[9.5px]">{path.length}-phase attack path</span>
                  {tags.slice(0, 3).map((t) => (
                    <span key={t} className="chip !py-0 !text-[9.5px] opacity-70">#{t}</span>
                  ))}
                  <span className="ml-auto inline-flex items-center gap-1 text-accent text-[11px] opacity-0 group-hover:opacity-100 transition-opacity">
                    Open <ArrowRight size={11} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* How to use */}
      <div className="card p-3.5 mt-5 flex items-start gap-2.5">
        <Database size={14} className="text-info shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-muted leading-relaxed">
          <span className="font-semibold text-foreground">Ground truth only —</span> every case file is built from
          public reporting: vendor post-mortems, SEC filings, CISA advisories and security-journalism sources, all
          linked on the case page. Each file ends with a server-graded comprehension check (+60 XP) that tests whether
          you understood the <em>root cause</em> — the skill that separates reporting readers from analysts.
        </p>
      </div>
    </div>
  );
}
