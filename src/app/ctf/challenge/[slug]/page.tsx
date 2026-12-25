import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ArrowLeft, FileDown, Users } from "lucide-react";
import { CatChip, LevelChip, MD } from "@/components/md";
import { FlagSubmit } from "@/components/ctf/flag-submit";
import { HintPanel } from "@/components/ctf/hint-panel";
import { WriteupPanel } from "@/components/ctf/writeup-panel";
import { ArenaNotes } from "@/components/ctf/notes";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ch = await prisma.ctfChallenge.findUnique({ where: { slug }, select: { title: true } });
  return { title: ch ? `CTF · ${ch.title}` : "CTF" };
}

export default async function ChallengePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();

  // PUBLIC fields only — flag and writeup are never selected, so they can never
  // reach the RSC payload or the client bundle.
  const challenge = await prisma.ctfChallenge.findUnique({
    where: { slug },
    select: {
      slug: true,
      category: true,
      title: true,
      points: true,
      difficulty: true,
      statement: true,
      artifacts: true,
      author: true,
      solves: true,
      hints: true,
    },
  });
  if (!challenge) notFound();

  const solve = user
    ? await prisma.ctfSolve.findUnique({
        where: { userId_challengeSlug: { userId: user.id, challengeSlug: slug } },
        select: { isBlood: true },
      })
    : null;
  const note = user
    ? await prisma.note.findUnique({
        where: { userId_refType_refId: { userId: user.id, refType: "ctf", refId: slug } },
      })
    : null;

  const hints = JSON.parse(challenge.hints) as string[];
  const artifacts = JSON.parse(challenge.artifacts) as { name: string; body: string }[];
  const solved = !!solve;

  return (
    <div>
      <Link href="/ctf" className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> CTF Arena
      </Link>

      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-black tracking-tight">{challenge.title}</h1>
          <CatChip cat={challenge.category} />
          <LevelChip level={challenge.difficulty} />
          {solved && (
            <span className="chip text-ok border-ok/40">{solve?.isBlood ? "solved · first blood" : "solved"}</span>
          )}
          <span className="ml-auto flex gap-1.5 flex-wrap">
            <span className="chip font-mono">{challenge.points} pts</span>
            <span className="chip">
              <Users size={11} /> {challenge.solves} solves
            </span>
            <span className="chip">by {challenge.author}</span>
          </span>
        </div>
      </div>

      <div className="workspace-grid gap-3">
        {/* LEFT: statement + artifacts */}
        <div className="min-w-0 space-y-3">
          <div className="card p-5">
            <div className="text-[10px] uppercase tracking-widest text-muted mb-2.5">Statement</div>
            <div className="prose-red text-[13.5px]">
              <MD text={challenge.statement} />
            </div>
          </div>

          {artifacts.length > 0 && (
            <div className="card p-4">
              <div className="text-[10px] uppercase tracking-widest text-muted mb-2.5">Artifacts</div>
              <div className="space-y-2">
                {artifacts.map((a, i) => (
                  <details key={a.name} className="rounded-lg border border-edge bg-surface2 overflow-hidden" open={i === 0}>
                    <summary className="list-none flex items-center gap-2 px-3 py-2 cursor-pointer select-none">
                      <FileDown size={13} className="text-info shrink-0" />
                      <span className="text-[12.5px] font-semibold font-mono">{a.name}</span>
                      <span className="chip !text-[10px] ml-auto">{a.body.length} B</span>
                    </summary>
                    <pre className="code-block" style={{ borderRadius: "0 0 8px 8px", borderTop: "none" }}>
                      {a.body}
                    </pre>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: submit / hints / writeup / notes */}
        <div className="min-w-0 space-y-3">
          <FlagSubmit slug={challenge.slug} points={challenge.points} solved={solved} />
          <HintPanel slug={challenge.slug} total={hints.length} />
          <WriteupPanel kind="challenge" slug={challenge.slug} solved={solved} />
          <ArenaNotes refType="ctf" refId={challenge.slug} initial={note?.body ?? ""} />
        </div>
      </div>
    </div>
  );
}
