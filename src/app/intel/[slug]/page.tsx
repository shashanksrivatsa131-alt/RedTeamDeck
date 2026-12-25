import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  ArrowRight, BookOpen, ChevronLeft, Clock3, Crosshair, ExternalLink, GraduationCap, ShieldAlert, Target, TrendingUp,
} from "lucide-react";
import { IntelQuizBox } from "@/components/intel/quiz-box";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await prisma.intelCase.findUnique({ where: { slug } });
  return { title: c ? `${c.title} · Intel` : "Case file" };
}

type Timeline = { date: string; event: string }[];
type AttackStep = { phase: string; tactic: string; technique: string; attackId: string; detail: string }[];

export default async function CaseFilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await prisma.intelCase.findUnique({ where: { slug } });
  if (!c) notFound();

  const [user, quiz] = await Promise.all([
    getCurrentUser(),
    prisma.intelQuiz.findUnique({ where: { caseSlug: slug } }),
  ]);
  const solved = user
    ? Boolean(await prisma.intelQuizSolve.findUnique({ where: { userId_caseSlug: { userId: user.id, caseSlug: slug } } }))
    : false;

  const timeline = JSON.parse(c.timeline) as Timeline;
  const attackPath = JSON.parse(c.attackPath) as AttackStep;
  const detection: string[] = JSON.parse(c.detection);
  const trainLinks: { label: string; href: string }[] = JSON.parse(c.trainLinks);
  const learnLinks: { code: string; title: string; href: string }[] = JSON.parse(c.learnLinks);
  const sources: { label: string; url: string }[] = JSON.parse(c.sources);
  const tags: string[] = JSON.parse(c.tags);

  return (
    <div>
      <Link href="/intel" className="inline-flex items-center gap-1 text-[12px] text-muted hover:text-accent mb-3 transition-colors">
        <ChevronLeft size={13} /> All case files
      </Link>

      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="w-9 h-9 rounded-lg border border-edge bg-surface2 grid place-items-center text-accent shrink-0">
          <Crosshair size={17} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-black tracking-tight leading-tight">{c.title}</h1>
          <p className="text-[12.5px] text-muted">
            {c.company} · {c.sector} · {c.year} · actor: <span className="text-accent/90 font-semibold">{c.actor}</span> · motive: {c.motive}
          </p>
        </div>
        <span className="ml-auto chip text-danger border-danger/40">{c.severity}</span>
      </div>

      {/* Summary + entry vector */}
      <div className="card p-4 mb-4">
        <p className="text-[13.5px] leading-relaxed">{c.summary}</p>
        <div className="mt-3 pt-3 border-t border-edge">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-1">Initial access — how they got in</div>
          <div className="text-[13.5px] font-semibold text-accent leading-relaxed">{c.entryVector}</div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Timeline */}
          <section className="card p-4">
            <h2 className="flex items-center gap-2 text-[14px] font-black mb-3">
              <Clock3 size={14} className="text-accent" /> Timeline — what happened, when
            </h2>
            <ol className="relative border-l border-edge ml-2 space-y-3.5">
              {timeline.map((t, i) => (
                <li key={i} className="pl-4">
                  <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-accent/70 border border-accent" style={{ marginTop: `${i * 0}` }} />
                  <div className="text-[11.5px] font-mono text-accent/90">{t.date}</div>
                  <div className="text-[13px] leading-relaxed mt-0.5">{t.event}</div>
                </li>
              ))}
            </ol>
          </section>

          {/* Attack path */}
          <section className="card p-4">
            <h2 className="flex items-center gap-2 text-[14px] font-black mb-1">
              <Target size={14} className="text-accent" /> Attack path — the full kill chain
            </h2>
            <p className="text-[11.5px] text-muted mb-3">Each phase maps to the MITRE ATT&amp;CK technique the attackers used.</p>
            <div className="space-y-2.5">
              {attackPath.map((s, i) => (
                <div key={i} className="rounded-lg border border-edge bg-surface2 p-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[13px]">{s.phase}</span>
                    <span className="chip !py-0 !text-[9.5px]">{s.tactic}</span>
                    <span className="ml-auto chip !py-0 !text-[9.5px] font-mono text-accent border-accent/40">{s.attackId}</span>
                  </div>
                  <div className="text-[12.5px] font-semibold mt-1">{s.technique}</div>
                  <p className="text-[12.5px] text-muted leading-relaxed mt-1">{s.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Impact */}
          <section className="card p-4 border-warn/30">
            <h2 className="flex items-center gap-2 text-[14px] font-black mb-2">
              <TrendingUp size={14} className="text-warn" /> Business impact
            </h2>
            <p className="text-[13.5px] leading-relaxed">{c.impact}</p>
          </section>

          {/* Detection lessons */}
          <section className="card p-4">
            <h2 className="flex items-center gap-2 text-[14px] font-black mb-2.5">
              <ShieldAlert size={14} className="text-info" /> Detection &amp; hardening lessons (the purple side)
            </h2>
            <ul className="space-y-2">
              {detection.map((d, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-relaxed">
                  <span className="text-accent font-mono shrink-0">{String(i + 1).padStart(2, "0")}</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Train it */}
          <section className="card p-4">
            <h3 className="flex items-center gap-2 text-[13px] font-black mb-2.5">
              <GraduationCap size={13} className="text-accent" /> Train this attack
            </h3>
            <p className="text-[11.5px] text-muted mb-2.5">Run the same tradecraft safely on the range:</p>
            <div className="space-y-1.5">
              {trainLinks.map((l) => (
                <Link key={l.href + l.label} href={l.href} className="block rounded-lg border border-edge bg-surface2 px-3 py-2 text-[12.5px] hover:border-accent/50 hover:text-accent transition-colors">
                  {l.label} <ArrowRight size={11} className="inline" />
                </Link>
              ))}
            </div>
          </section>

          {/* Learn it */}
          <section className="card p-4">
            <h3 className="flex items-center gap-2 text-[13px] font-black mb-2.5">
              <BookOpen size={13} className="text-accent" /> Learn the theory
            </h3>
            <div className="space-y-1.5">
              {learnLinks.map((l) => (
                <Link key={l.code} href={l.href} className="block rounded-lg border border-edge bg-surface2 px-3 py-2 hover:border-accent/50 transition-colors group">
                  <span className="font-mono text-[11px] text-accent">{l.code}</span>
                  <span className="text-[12px] ml-1.5 group-hover:text-accent transition-colors">{l.title}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Sources */}
          <section className="card p-4">
            <h3 className="flex items-center gap-2 text-[13px] font-black mb-2.5">
              <ExternalLink size={13} className="text-accent" /> Public sources (the real reporting)
            </h3>
            <ul className="space-y-1.5">
              {sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[12.5px] text-accent hover:underline leading-snug block">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-1 mt-3 pt-2.5 border-t border-edge">
              {tags.map((t) => <span key={t} className="chip !py-0 !text-[9.5px] opacity-70">#{t}</span>)}
            </div>
          </section>
        </div>
      </div>

      {/* Quiz */}
      {quiz && (
        <div className="mt-5">
          <IntelQuizBox
            caseSlug={c.slug}
            question={quiz.question}
            options={JSON.parse(quiz.options) as string[]}
            xp={quiz.xp}
            alreadySolved={solved}
          />
        </div>
      )}
    </div>
  );
}
