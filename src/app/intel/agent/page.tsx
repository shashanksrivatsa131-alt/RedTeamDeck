import Link from "next/link";
import { getLab } from "@/lib/labs";
import { getCurrentUser } from "@/lib/auth";
import { BookOpen, Bot } from "lucide-react";
import { AgentChat } from "@/components/intel/agent-chat";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "AI Intel Analyst",
  description: "Ask the AI analyst anything about real-world attacks — it searches the live internet and answers with cited sources.",
};

const SUGGESTIONS = [
  "How did attackers breach MGM Resorts in 2023?",
  "What are the most recently exploited CVEs right now?",
  "What initial access vectors are ransomware gangs using this quarter?",
  "How does a bug bounty program triage reports?",
  "What is the latest on infostealer malware campaigns?",
  "How do red teams bypass MFA in real engagements?",
];

export default async function AgentPage() {
  const [user, labMeta] = await Promise.all([getCurrentUser(), getLab("intel-agent")]);

  return (
    <div>
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="w-9 h-9 rounded-lg border border-edge bg-surface2 grid place-items-center text-accent shrink-0">
          <Bot size={17} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-black tracking-tight leading-tight">AI Intel Analyst</h1>
          <p className="text-[12.5px] text-muted">
            Live internet research — the agent searches current public reporting and answers with cited sources.
          </p>
        </div>
        <Link href="/intel" className="ml-auto chip hover:border-accent/60 hover:text-accent transition-colors">
          ← Intel Center
        </Link>
      </div>

      <AgentChat suggestions={SUGGESTIONS} />

      {/* Learn-first panel */}
      {labMeta && labMeta.relatedCourses.length > 0 && (
        <div className="card p-4 mt-4">
          <div className="flex items-center gap-2 flex-wrap mb-2.5">
            <BookOpen size={15} className="text-accent" />
            <span className="font-bold text-[14px]">Learn it first</span>
            <span className="text-[11.5px] text-muted">— the Academy courses behind intel work</span>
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
