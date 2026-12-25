"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, ExternalLink, RefreshCw, Rss } from "lucide-react";

type Bulletin = { url: string; title: string; summary: string; source: string; category: string; severity: string };

const SEV_STYLE: Record<string, string> = {
  critical: "text-danger border-danger/40",
  high: "text-warn border-warn/40",
  medium: "text-info border-info/40",
  low: "text-muted border-edge",
};
const CAT_LABEL: Record<string, string> = { breach: "Breach", cve: "Vulnerability", report: "Research", tooling: "Tooling" };

export function IntelSyncPanel({ initial }: { initial: Bulletin[] }) {
  const [bulletins, setBulletins] = useState<Bulletin[]>(initial);
  const [syncing, setSyncing] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function sync() {
    setSyncing(true);
    setNote(null);
    try {
      const res = await fetch("/api/ai/sync", { method: "POST" });
      const data = await res.json();
      if (data.ok) {
        setNote(`Agent synced the internet — ${data.added} new report${data.added === 1 ? "" : "s"} (${data.total} total in the intel DB).`);
        // refresh from the server-rendered source of truth
        window.location.reload();
      } else {
        setNote(data.reason ?? "Sync unavailable right now.");
      }
    } catch {
      setNote("Sync failed — try again in a moment.");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 flex-wrap mb-3">
        <Rss size={14} className="text-accent" />
        <span className="font-bold text-[13.5px]">Live intel feed</span>
        <span className="text-[11px] text-muted">— kept current by the AI agent&apos;s internet sync</span>
        <button
          onClick={sync}
          disabled={syncing}
          className="ml-auto chip hover:border-accent/60 hover:text-accent transition-colors disabled:opacity-60"
          title="Pull the latest public breach / CVE / research reports via the AI agent"
        >
          <RefreshCw size={11} className={syncing ? "animate-spin" : ""} />
          {syncing ? "Syncing…" : "Sync now"}
        </button>
        <Link href="/intel/agent" className="chip hover:border-accent/60 hover:text-accent transition-colors">
          <Bot size={11} /> Ask the analyst
        </Link>
      </div>

      {note && <div className="text-[12px] text-accent mb-2.5">{note}</div>}

      {bulletins.length === 0 ? (
        <p className="text-[12.5px] text-muted leading-relaxed">
          No bulletins synced yet. Press <span className="font-semibold">Sync now</span> and the AI agent will pull the
          latest public breach reports, exploited-CVE advisories and security research straight from the internet into
          this feed.
        </p>
      ) : (
        <ul className="space-y-2">
          {bulletins.map((b) => (
            <li key={b.url} className="rounded-lg border border-edge bg-surface2 p-3 hover:border-accent/40 transition-colors">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`chip !py-0 !text-[9px] ${SEV_STYLE[b.severity] ?? ""}`}>{b.severity}</span>
                <span className="chip !py-0 !text-[9px]">{CAT_LABEL[b.category] ?? b.category}</span>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] font-semibold hover:text-accent transition-colors"
                >
                  {b.title}
                </a>
                <span className="ml-auto text-[10.5px] text-muted inline-flex items-center gap-1">
                  {b.source} <ExternalLink size={10} />
                </span>
              </div>
              {b.summary && <p className="text-[12px] text-muted leading-relaxed mt-1.5 line-clamp-3">{b.summary}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
