import Link from "next/link";
import { getLabCatalog, type LabWithStats } from "@/lib/labs";
import { getCurrentUser } from "@/lib/auth";
import {
  ArrowRight, Award, Binary, BookOpen, Bot, Bug, Building2, CheckCircle2, EyeOff, FileCode2, Flag,
  Mail, Newspaper, Radar, Repeat, Server, Terminal, Zap, GraduationCap, ClipboardCheck, BookOpenCheck,
} from "lucide-react";
import { LevelChip } from "@/components/md";
import { ProgressBar } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Training Labs",
  description: "Every practical module on the range — tool workbenches, CTF arena, machine range, bounty range, drills and certification exams — as one hands-on training curriculum.",
};

const ICONS: Record<string, typeof Terminal> = {
  Terminal, Repeat, FileCode2, EyeOff, Radar, Mail, Binary, Flag, Server, Bug, Zap, Award, Newspaper, Bot, Building2, BookOpenCheck,
};

const GROUPS: { key: string; label: string; blurb: string }[] = [
  { key: "field", label: "Real-World Intel", blurb: "How attackers actually got in — published breach case files plus an AI analyst with live internet search." },
  { key: "workbench", label: "Tool Workbenches", blurb: "Seven simulated tools that behave like the real thing — train the muscle memory." },
  { key: "arena", label: "Arena & Machine Range", blurb: "Full attack chains under CTF pressure — from recon to loot." },
  { key: "engage", label: "Engagement Simulator", blurb: "Full-company VAPT engagements: scoping, recon, exploitation, privesc and the report." },
  { key: "bounty", label: "Bug Bounty Range", blurb: "Real policies, live surfaces, planted bugs, a methodology playbook and an automated triage engine." },
  { key: "drills", label: "Skill Drills", blurb: "Rapid-fire recall across every domain of the trade." },
  { key: "certify", label: "Certification Exams", blurb: "Question banks plus scenario-based hands-on — prove it, get certified." },
];

function LabIcon({ icon }: { icon: string }) {
  const C = ICONS[icon] ?? Terminal;
  return <C size={16} />;
}

function LabCard({ lab }: { lab: LabWithStats }) {
  const p = lab.stats.progress;
  return (
    <div className="card p-4 group relative hover:border-accent/50 transition-colors">
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="h-8 w-8 grid place-items-center rounded-lg bg-accentsoft text-accent shrink-0 group-hover:scale-105 transition-transform">
          <LabIcon icon={lab.icon} />
        </span>
        {/* stretched link: makes the whole card clickable without ever nesting anchors */}
        <Link href={lab.href} className="font-bold group-hover:text-accent transition-colors after:absolute after:inset-0 after:content-['']">
          {lab.name}
        </Link>
        <span className="ml-auto flex gap-1.5 items-center relative z-10">
          <LevelChip level={lab.difficulty} />
        </span>
      </div>
      <p className="text-[12.5px] text-muted leading-relaxed mt-2.5">{lab.brief}</p>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {lab.skills.slice(0, 4).map((s) => (
          <span key={s} className="chip !text-[10px]">{s}</span>
        ))}
        {lab.skills.length > 4 && <span className="chip !text-[10px] opacity-70">+{lab.skills.length - 4} more</span>}
      </div>

      <div className="flex items-center gap-2 flex-wrap mt-3 text-[11px] text-muted">
        <span className="tabular-nums font-semibold text-foreground/80">{lab.stats.countLabel}</span>
        {lab.stats.xpLabel && <span className="chip !py-0 !text-[9.5px]">{lab.stats.xpLabel}</span>}
        {lab.stats.passed && <span className="chip !py-0 !text-[9.5px] text-ok border-ok/40"><CheckCircle2 size={10} className="inline mr-0.5" />certified</span>}
        <span className="ml-auto inline-flex items-center gap-1 text-accent opacity-0 group-hover:opacity-100 transition-opacity">
          Enter <ArrowRight size={11} />
        </span>
      </div>

      {p && (
        <div className="mt-2.5">
          <div className="flex justify-between text-[10px] text-muted mb-1">
            <span>{p.label}</span>
            <span className="tabular-nums">{Math.round((p.done / Math.max(p.total, 1)) * 100)}%</span>
          </div>
          <ProgressBar value={(p.done / Math.max(p.total, 1)) * 100} />
        </div>
      )}

      {lab.relatedCourses.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-edge relative z-10">
          <div className="text-[9.5px] uppercase tracking-widest text-muted mb-1.5 flex items-center gap-1">
            <BookOpen size={10} /> Learn it first
          </div>
          <div className="flex flex-wrap gap-1.5">
            {lab.relatedCourses.slice(0, 4).map((c) =>
              c.href ? (
                <Link
                  key={c.slug}
                  href={c.href}
                  className="chip !text-[10px] hover:border-accent hover:text-accent transition-colors font-mono relative z-10"
                  title={`${c.code} — ${c.title}`}
                >
                  {c.code}
                </Link>
              ) : (
                <span key={c.slug} className="chip !text-[10px] font-mono opacity-60" title={c.title}>
                  {c.code}
                </span>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default async function LabsPage() {
  const labs = await getLabCatalog();

  const byGroup = new Map<string, LabWithStats[]>();
  for (const lab of labs) {
    const arr = byGroup.get(lab.group) ?? [];
    arr.push(lab);
    byGroup.set(lab.group, arr);
  }

  const totalLabs = labs.length;
  const wbCount = labs.filter((l) => l.moduleType === "workbench").length;
  const handsOn = labs.filter((l) => l.moduleType !== "exam").length;
  const certs = labs.filter((l) => l.moduleType === "exam").length;

  const stats = [
    { label: "Training labs", value: totalLabs },
    { label: "Tool workbenches", value: wbCount },
    { label: "Hands-on ranges", value: handsOn },
    { label: "Certification labs", value: certs },
  ];

  return (
    <div className="space-y-7">
      {/* Hero */}
      <section className="card p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none" style={{ background: "radial-gradient(700px 240px at 18% 0%, var(--accent), transparent)" }} />
        <div className="flex flex-wrap items-center gap-2 mb-3 text-[10px] uppercase tracking-widest text-muted">
          <span className="chip">Training Labs</span>
          <span className="chip">Practical learning</span>
          <span className="chip !text-accent !border-accent/40">{totalLabs} labs · server-graded</span>
        </div>
        <h1 className="text-3xl sm:text-[38px] font-black leading-[1.05] tracking-tight max-w-3xl">
          Every module on this range is a <span className="text-accent">lab</span> —<br />
          learn the theory, then train the hands.
        </h1>
        <p className="mt-4 max-w-2xl text-muted leading-relaxed">
          All practical modules live here as one training curriculum: real-world breach case files kept current by an
          AI intel agent, seven tool workbenches, the CTF arena and machine range, a full-company VAPT engagement
          simulator, the bug-bounty range and playbook, rapid-fire drills and the certification exams. Each lab tells
          you the skills it drills and the Academy courses that teach the underlying theory — so you can learn it,
          then immediately train it. Every answer is graded server-side.
        </p>

        {/* Learn → Train → Certify strip */}
        <div className="mt-5 grid sm:grid-cols-3 gap-2.5">
          <Link href="/academy" className="rounded-lg border border-edge bg-surface2 p-3.5 hover:border-accent/50 transition-colors group">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted mb-1">
              <GraduationCap size={13} className="text-accent" /> Step 1 — Learn
            </div>
            <div className="text-[13px] font-bold group-hover:text-accent transition-colors">Academy courses &amp; lessons</div>
            <div className="text-[11.5px] text-muted mt-0.5">50 courses · 200 hands-on lessons with worked examples</div>
          </Link>
          <div className="rounded-lg border border-accent/40 bg-accentsoft p-3.5">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted mb-1">
              <Zap size={13} className="text-accent" /> Step 2 — Train
            </div>
            <div className="text-[13px] font-bold text-accent">Training labs (you are here)</div>
            <div className="text-[11.5px] text-muted mt-0.5">Intel · workbenches · arena · VAPT · bounty · gauntlet</div>
          </div>
          <Link href="/exam" className="rounded-lg border border-edge bg-surface2 p-3.5 hover:border-accent/50 transition-colors group">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted mb-1">
              <ClipboardCheck size={13} className="text-accent" /> Step 3 — Certify
            </div>
            <div className="text-[13px] font-bold group-hover:text-accent transition-colors">Scenario exams &amp; certs</div>
            <div className="text-[11.5px] text-muted mt-0.5">7 certifications · 140 questions incl. hands-on scenarios</div>
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {stats.map((s) => (
          <div key={s.label} className="card p-3.5">
            <div className="text-2xl font-black tabular-nums">{s.value}</div>
            <div className="text-[11px] text-muted mt-0.5">{s.label}</div>
          </div>
        ))}
      </section>

      {/* Grouped lab catalog */}
      {GROUPS.map((g) => {
        const items = byGroup.get(g.key) ?? [];
        if (!items.length) return null;
        return (
          <section key={g.key}>
            <div className="mb-2.5">
              <h2 className="text-lg font-black tracking-tight">{g.label}</h2>
              <p className="text-[12px] text-muted mt-0.5">{g.blurb}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {items.map((lab) => (
                <LabCard key={lab.slug} lab={lab} />
              ))}
            </div>
          </section>
        );
      })}

      {/* Learn-first companion */}
      <section className="card p-5 flex items-start gap-3">
        <BookOpen size={18} className="text-accent shrink-0 mt-0.5" />
        <div>
          <div className="font-bold mb-1">Every lab maps back to the Academy</div>
          <p className="text-[13px] text-muted leading-relaxed">
            Each card above lists the course codes that teach the theory behind the lab — the full{" "}
            <Link href="/academy" className="text-accent hover:underline">OffSec Academy curriculum</Link>{" "}
            covers hacking basics, web exploitation, network &amp; AD attacks, binary exploitation, wireless,
            social engineering, cloud, purple ops, defense and leadership. Open any course page to see exactly
            which labs drill the skills it teaches.
          </p>
        </div>
      </section>
    </div>
  );
}
