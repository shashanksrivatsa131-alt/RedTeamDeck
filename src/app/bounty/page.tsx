import Link from "next/link";
import prisma from "@/lib/prisma";
import {
  Ban,
  Bug,
  Calculator,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Compass,
  Copy,
  Crosshair,
  DollarSign,
  FileCheck2,
  FlaskConical,
  Radar,
  Send,
  Target,
} from "lucide-react";

export const metadata = { title: "Bug Bounty Hub" };
export const dynamic = "force-dynamic";

type ScopeSpec = { inScope: { target: string; notes: string }[]; outOfScope: { target: string; reason: string }[] };
type RewardsSpec = { low: string; medium: string; high: string; critical: string };

/** "$100 – $500" style strings → numeric bounds. */
function bounds(s: string): number[] {
  return (s.match(/\$[\d,]+/g) ?? []).map((t) => Number(t.replace(/[^0-9]/g, "")));
}

function rewardBand(rewards: RewardsSpec): string {
  const lo = bounds(rewards.low)[0] ?? 0;
  const hiArr = bounds(rewards.critical);
  const hi = hiArr.length ? hiArr[hiArr.length - 1] : lo;
  return `$${lo.toLocaleString()} – $${hi.toLocaleString()}`;
}

const TRIAGE_OUTCOMES = [
  {
    icon: CheckCircle2,
    cls: "text-ok",
    title: "triaged valid",
    text: "Reproduced on the target with the expected response signature — reward issued and +150 XP to the hunter.",
  },
  {
    icon: Copy,
    cls: "text-warn",
    title: "duplicate",
    text: "Real, but already tracked internally. Known issues are not eligible for rewards — sharpen the next hunt instead.",
  },
  {
    icon: Ban,
    cls: "text-accent",
    title: "out of scope",
    text: "The bug is real, but the target sits outside the program's policy. Read scope exclusions before you spend hours.",
  },
  {
    icon: CircleAlert,
    cls: "text-muted",
    title: "needs revision",
    text: "Could not reproduce, or the report lacks the observed evidence. Tighten the endpoint, class or signature and resubmit.",
  },
];

const PLAYBOOK = [
  {
    icon: Crosshair,
    title: "Recon the surface",
    text: "Read the policy before the first request. Enumerate every endpoint in the target explorer, note methods, headers and baseline responses, and map what belongs where. You cannot spot an anomaly you never baselined.",
  },
  {
    icon: Radar,
    title: "Probe for anomalies",
    text: "Vary one thing at a time — identifiers, parameters, content types — and diff each response against the baseline. Verbose errors, echoed input, unexpected headers and missing auth checks are signals; log the exact request that produced them.",
  },
  {
    icon: FlaskConical,
    title: "Verify impact",
    text: "A signal only becomes a vulnerability when you can state the impact: whose data, which privilege, what action. One changed identifier returning another account's record is proof — stop the moment the effect is demonstrated.",
  },
  {
    icon: FileCheck2,
    title: "Document the PoC",
    text: "Reproduce it twice, then write it so a triager reproduces it once: exact request, observed response signature, and a one-line impact statement. Redact anything that belongs to another user.",
  },
  {
    icon: Send,
    title: "Submit a precise report",
    text: "One issue per report: affected endpoint, bug class, a vector a stranger can re-run, and the evidence you observed. Precision is what separates a paid report from a closed one.",
  },
];

export default async function BountyHubPage() {
  const programs = await prisma.bountyProgram.findMany({ orderBy: { order: "asc" } });
  const parsed = programs.map((p) => ({
    ...p,
    scope: JSON.parse(p.scope) as ScopeSpec,
    rewards: JSON.parse(p.rewards) as RewardsSpec,
  }));

  const targetCount = parsed.reduce((n, p) => n + p.scope.inScope.length, 0);
  const topReward = Math.max(
    ...parsed.map((p) => {
      const b = bounds(p.rewards.critical);
      return b.length ? b[b.length - 1] : 0;
    })
  );

  return (
    <div>
      {/* Hero */}
      <div className="mb-5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/30 bg-accentsoft text-accent shrink-0">
            <Bug size={18} />
          </span>
          <h1 className="text-2xl font-black tracking-tight">Bug Bounty Hub</h1>
          <span className="chip">{programs.length} programs</span>
          <span className="chip">
            <Target size={11} /> {targetCount} authorized targets
          </span>
          <span className="chip">
            <DollarSign size={11} /> rewards up to ${topReward.toLocaleString()}
          </span>
        </div>
        <p className="text-muted text-[13.5px] mt-2 max-w-3xl leading-relaxed">
          Six synthetic vulnerability-reward programs — fintech rails, marketplaces, media platforms and more.
          Probe each program's surface, find the planted flaws, and file reports to the automated triage engine:
          valid and evidenced reports pay out, duplicates and out-of-scope targets do not.
        </p>
        <div className="flex gap-2 mt-3 flex-wrap">
          <Link href="/bounty/playbook" className="btn btn-sm btn-primary">
            <Compass size={13} /> The Playbook — how bug bounty works
          </Link>
          <Link href="/bounty/reports" className="btn btn-sm">
            <ClipboardList size={13} /> My submissions
          </Link>
          <Link href="/bounty/cvss" className="btn btn-sm">
            <Calculator size={13} /> CVSS calculator
          </Link>
        </div>
      </div>

      {/* How triage works */}
      <div className="card p-4 mb-3">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5">
          <CheckCircle2 size={12} /> How triage works
        </div>
        <div className="grid gap-2 md:grid-cols-4">
          {TRIAGE_OUTCOMES.map((o) => (
            <div key={o.title} className="rounded-lg border border-edge p-3">
              <div className={`flex items-center gap-1.5 font-bold text-[12.5px] ${o.cls}`}>
                <o.icon size={14} /> {o.title}
              </div>
              <p className="text-[12px] text-muted mt-1.5 leading-relaxed">{o.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Program cards */}
      <div className="grid gap-3 md:grid-cols-2 mb-3">
        {parsed.map((p) => (
          <Link key={p.slug} href={`/bounty/${p.slug}`} className="card p-4 group hover:border-accent/50 transition-colors">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold group-hover:text-accent transition-colors">{p.name}</span>
              <span className="chip ml-auto">
                <DollarSign size={11} /> {rewardBand(p.rewards)}
              </span>
            </div>
            <div className="text-[12px] text-muted mt-0.5">{p.vendor}</div>
            <p className="text-[13px] text-muted mt-2 leading-relaxed">{p.brief}</p>
            <div className="flex gap-1.5 mt-3 flex-wrap">
              <span className="chip">
                <Target size={11} /> {p.scope.inScope.length} in-scope
              </span>
              <span className="chip text-accent border-accent/30">
                <Ban size={11} /> {p.scope.outOfScope.length} excluded
              </span>
              <span className="chip group-hover:text-accent transition-colors">
                open program <ChevronRight size={11} />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Hunter's playbook */}
      <div className="card p-4">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-3">
          <Compass size={12} /> Hunter&rsquo;s playbook
        </div>
        <ol className="grid gap-2.5 md:grid-cols-2">
          {PLAYBOOK.map((s, i) => (
            <li key={s.title} className="rounded-lg border border-edge p-3">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="chip font-mono !px-1.5">{String(i + 1).padStart(2, "0")}</span>
                <s.icon size={14} className="text-accent shrink-0" />
                <span className="font-bold text-[13px]">{s.title}</span>
              </div>
              <p className="text-[12.5px] text-muted leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
