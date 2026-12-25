import prisma from "@/lib/prisma";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, ExternalLink, ListOrdered } from "lucide-react";
import { LessonBlocks, type TheoryBlock } from "@/components/lesson-blocks";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Bug Bounty Playbook",
  description: "How bug bounty actually works, end to end — program selection, recon pipelines, the classes that pay, PoC discipline, report writing, triage lifecycle and career progression.",
};

export default async function PlaybookPage() {
  const steps = await prisma.bountyPlaybook.findMany({ orderBy: { step: "asc" } });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="w-9 h-9 rounded-lg border border-edge bg-surface2 grid place-items-center text-accent shrink-0">
          <BookOpenCheck size={17} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-black tracking-tight leading-tight">Bug Bounty Playbook</h1>
          <p className="text-[12.5px] text-muted">
            How bug bounty actually works, end to end — then practice every step on the range.
          </p>
        </div>
        <Link href="/bounty" className="ml-auto chip hover:border-accent/60 hover:text-accent transition-colors">
          Hunt on the range <ArrowRight size={11} />
        </Link>
      </div>

      {/* Step index strip */}
      <div className="card p-3 mb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <ListOrdered size={13} className="text-accent mr-1" />
          {steps.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="chip hover:border-accent/60 hover:text-accent transition-colors">
              <span className="font-mono">{s.step}</span> {s.title.split(":")[0]}
            </a>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {steps.map((s) => {
          const body = JSON.parse(s.body) as TheoryBlock[];
          const practiceLinks: { label: string; href: string }[] = JSON.parse(s.practiceLinks);
          const realRefs: { label: string; url: string }[] = JSON.parse(s.realRefs);
          return (
            <section key={s.slug} id={s.slug} className="card p-4 scroll-mt-20">
              <div className="flex items-center gap-2.5 flex-wrap mb-2.5">
                <span className="h-8 w-8 grid place-items-center rounded-lg bg-accentsoft text-accent font-mono font-black text-[13px] shrink-0">
                  {s.step}
                </span>
                <h2 className="text-[15.5px] font-black tracking-tight">{s.title}</h2>
                <span className="chip !py-0 !text-[9.5px] ml-auto">step {s.step} / {steps.length}</span>
              </div>
              <p className="text-[12.5px] text-muted leading-relaxed mb-3.5">{s.brief}</p>

              <LessonBlocks blocks={body} />

              {/* practice + refs */}
              <div className="grid gap-3 md:grid-cols-2 mt-4 pt-3.5 border-t border-edge">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">Practice it on the range</div>
                  <div className="space-y-1.5">
                    {practiceLinks.map((p) => (
                      <Link
                        key={p.href + p.label}
                        href={p.href}
                        className="block rounded-lg border border-edge bg-surface2 px-3 py-2 text-[12.5px] hover:border-accent/50 hover:text-accent transition-colors"
                      >
                        {p.label} <ArrowRight size={11} className="inline" />
                      </Link>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">Real-world references</div>
                  <ul className="space-y-1.5">
                    {realRefs.map((r) => (
                      <li key={r.url}>
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[12.5px] text-accent hover:underline leading-snug inline-flex items-start gap-1"
                        >
                          <ExternalLink size={11} className="mt-0.5 shrink-0" />
                          {r.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* CTA */}
      <div className="card p-4 mt-4 border-accent/40 bg-accentsoft">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="min-w-0 flex-1">
            <div className="font-bold text-[14px]">The loop is trained — now run it live</div>
            <p className="text-[12.5px] text-muted leading-relaxed mt-0.5">
              Take the playbook to the Bug Bounty Hub: 6 programs, 46 planted bugs, duplicate and out-of-scope traps — every report graded by the automated triage engine.
            </p>
          </div>
          <Link href="/bounty" className="btn-primary shrink-0">
            Enter the Bug Bounty Hub <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
