import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getLab } from "@/lib/labs";
import { publicCatalog } from "@/lib/models";
import { councilStats } from "@/lib/council";
import { BookOpen, Gavel, Globe2 } from "lucide-react";
import { CouncilConsole } from "@/components/council/council-console";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Model Council",
  description:
    "Ten frontier AI model personas — GPT, Claude, Gemini, Grok, DeepSeek, Qwen, Kimi, GLM, Mistral, Muse — answer your question in parallel; a neutral Chairman synthesizes the consensus.",
};

const SUGGESTIONS = [
  "Plan an authorized red-team engagement against a synthetic retailer: initial access through the helpdesk",
  "What is the most reliable way red teams get past MFA today, and what stops it?",
  "How would you approach a Kubernetes cluster with an exposed Kubelet?",
  "Draft the detection strategy for Kerberoasting in a Windows domain",
  "What are attackers doing with AI right now, per the latest reporting?",
  "OSINT plan for a company about to acquire a startup — what do you enumerate first?",
];

const COUNTRY_LABEL: Record<string, string> = { US: "United States", CN: "China", EU: "European Union" };

export default async function CouncilPage() {
  const user = await getCurrentUser();
  const [models, stats, labMeta] = await Promise.all([
    Promise.resolve(publicCatalog()),
    councilStats(user.id),
    getLab("model-council"),
  ]);

  return (
    <div>
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="w-9 h-9 rounded-lg border border-edge bg-surface2 grid place-items-center text-accent shrink-0">
          <Gavel size={17} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-black tracking-tight leading-tight">Model Council</h1>
          <p className="text-[12.5px] text-muted">
            Ten frontier model families, ten doctrines, one war room — parallel briefs, live internet grounding, a
            neutral Chairman synthesis.
          </p>
        </div>
        <span className="ml-auto chip">v4 · 10 seats</span>
      </div>

      <CouncilConsole models={models} suggestions={SUGGESTIONS} stats={stats} />

      {/* roster */}
      <div className="mt-5">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Globe2 size={15} className="text-accent" />
          <span className="font-bold text-[14px]">The frontier roster</span>
          <span className="text-[11.5px] text-muted">
            — every major lab on earth, December 2026 generation, one council seat each
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {models.map((m) => (
            <div key={m.key} className="card p-3.5 flex flex-col gap-2 hover:border-accent/40 transition-colors">
              <div className="flex items-center gap-2">
                <span
                  className="w-8 h-8 rounded-lg grid place-items-center text-white text-[11px] font-black shrink-0"
                  style={{ background: m.accent }}
                >
                  {m.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="font-bold text-[13px] truncate" style={{ color: m.accent }}>
                    {m.name}
                  </div>
                  <div className="text-[10.5px] text-muted truncate">
                    {m.vendor} · {COUNTRY_LABEL[m.country]}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                <span className="chip !py-0 !text-[9.5px] !border-accent/40 !text-accent">{m.role}</span>
                <span className="chip !py-0 !text-[9.5px]">{Math.round(m.contextK)}K ctx</span>
              </div>
              <p className="text-[11.5px] text-muted leading-relaxed">{m.doctrine}</p>
              <div className="mt-auto pt-1 border-t border-edge text-[10px] text-muted">
                {m.strengths.slice(0, 3).join(" · ")}
              </div>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-muted mt-3 leading-relaxed max-w-3xl">
          Personas are patterned after the public release cadence and known strengths of each family (versions current
          as of December 2026) and run on the platform&apos;s own inference engine with live internet grounding — no
          third-party model APIs are called. Every convening makes real parallel inference calls, one per seated model,
          then a chairman pass merges the briefs.
        </p>
      </div>

      {/* recent sessions */}
      {stats.recent.length > 0 && (
        <div className="card p-4 mt-4">
          <div className="font-bold text-[14px] mb-2.5">Recent convenings</div>
          <div className="space-y-1.5">
            {stats.recent.map((r) => (
              <div key={r.id} className="flex items-center gap-2 text-[12px]">
                <span className="chip !py-0 !text-[9px] shrink-0">{r.mode}</span>
                <span className="chip !py-0 !text-[9px] shrink-0 !border-edge">{r.topic}</span>
                <span className="truncate text-muted">{r.question}</span>
                <span className="ml-auto text-[10px] text-muted shrink-0">
                  {new Date(r.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Learn-first panel */}
      {labMeta && labMeta.relatedCourses.length > 0 && (
        <div className="card p-4 mt-4">
          <div className="flex items-center gap-2 flex-wrap mb-2.5">
            <BookOpen size={15} className="text-accent" />
            <span className="font-bold text-[14px]">Learn it first</span>
            <span className="text-[11.5px] text-muted">— the Academy courses behind AI red-team work</span>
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
    </div>
  );
}
