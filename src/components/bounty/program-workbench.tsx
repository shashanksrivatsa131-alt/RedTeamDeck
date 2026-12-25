"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, DollarSign, Send, Zap } from "lucide-react";
import { STATUS_META, StatusChip } from "@/components/bounty/status";

export type ReportRow = {
  id: number;
  bugType: string;
  endpoint: string;
  status: string;
  triageReason: string;
  reward: number;
  createdAt: string;
};

type SurfaceEntry = { path: string; method: string; response: string };

type Verdict = {
  status?: string;
  reason?: string;
  reward?: number;
  xpAwarded?: number;
  error?: string;
};

const BUG_CLASSES = [
  "SQL Injection",
  "IDOR",
  "Stored XSS",
  "Reflected XSS",
  "SSRF",
  "Open Redirect",
  "Information Disclosure",
  "Authentication Bypass",
  "CSRF",
];

export function ProgramWorkbench({
  programSlug,
  programName,
  initialReports,
}: {
  programSlug: string;
  programName: string;
  initialReports: ReportRow[];
}) {
  const [surface, setSurface] = useState<SurfaceEntry[]>([]);
  const [surfaceError, setSurfaceError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [bugType, setBugType] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [vector, setVector] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [reports, setReports] = useState<ReportRow[]>(initialReports);
  const formRef = useRef<HTMLDivElement>(null);
  const verdictRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/bounty/surface?slug=${encodeURIComponent(programSlug)}`)
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as { surface?: SurfaceEntry[]; error?: string } | null;
        if (!alive) return;
        if (res.ok && Array.isArray(data?.surface)) {
          setSurface(data.surface as SurfaceEntry[]);
        } else {
          setSurfaceError(data?.error ?? "Could not load the program surface.");
        }
      })
      .catch(() => {
        if (alive) setSurfaceError("Could not load the program surface.");
      });
    return () => {
      alive = false;
    };
  }, [programSlug]);

  useEffect(() => {
    if (verdict && !verdict.error) verdictRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [verdict]);

  function reportEndpoint(path: string) {
    setEndpoint(path);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function submit() {
    if (busy) return;
    if (!bugType.trim() || !endpoint.trim() || !vector.trim() || !description.trim()) {
      setVerdict({ error: "Fill in the bug class, endpoint, vector and evidence before sending to triage." });
      return;
    }
    setBusy(true);
    setVerdict(null);
    try {
      const res = await fetch("/api/bounty/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programSlug, bugType, endpoint, vector, description }),
      });
      const data = (await res.json().catch(() => null)) as Verdict & {
        report?: ReportRow;
        error?: string;
      };
      if (res.ok && data?.report) {
        setVerdict({ status: data.status, reason: data.reason, reward: data.reward ?? 0, xpAwarded: data.xpAwarded });
        setReports((prev) => [data.report as ReportRow, ...prev]);
      } else {
        setVerdict({ error: data?.error ?? "Triage engine unreachable — try again." });
      }
    } catch {
      setVerdict({ error: "Network error — try again." });
    }
    setBusy(false);
  }

  const vMeta = verdict && !verdict.error ? STATUS_META[verdict.status ?? ""] ?? STATUS_META["needs-revision"] : null;
  const VIcon = vMeta?.icon;

  return (
    <div className="workspace-grid gap-3">
      {/* LEFT: target explorer */}
      <div className="card p-4 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <div className="text-[10px] uppercase tracking-widest text-muted">Target explorer</div>
          <span className="chip !text-[10px]">{surface.length} endpoints</span>
        </div>
        <p className="text-[12px] text-muted mb-3 leading-relaxed">
          Probe the program surface: click an endpoint to read its simulated response. Verbose errors, echoed
          input and missing auth checks are where hunts start.
        </p>
        {surfaceError && <div className="text-[13px] text-accent">{surfaceError}</div>}
        {!surfaceError && surface.length === 0 && <div className="text-[13px] text-muted">Loading surface…</div>}
        <div className="space-y-2">
          {surface.map((s, i) => {
            const isOpen = selected === i;
            return (
              <div
                key={s.path}
                className={`rounded-lg border transition-colors ${isOpen ? "border-accent/40" : "border-edge"}`}
              >
                <button
                  className="w-full text-left px-3 py-2 flex items-center gap-2"
                  onClick={() => setSelected(isOpen ? null : i)}
                >
                  <span className="chip font-mono !px-1.5 shrink-0">{s.method}</span>
                  <span className="font-mono text-[11.5px] truncate flex-1 min-w-0">{s.path}</span>
                  <ChevronDown
                    size={14}
                    className={`text-muted shrink-0 transition-transform ${isOpen ? "" : "-rotate-90"}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-3 pb-3 fade-in">
                    <pre className="code-block !text-[11.5px]">{s.response}</pre>
                    <button className="btn btn-sm mt-2" onClick={() => reportEndpoint(s.path)}>
                      Report this endpoint
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT: submission form + my reports for this program */}
      <div className="min-w-0 space-y-3">
        <div className="card p-4" ref={formRef}>
          <div className="flex items-center justify-between mb-2.5">
            <div className="text-[10px] uppercase tracking-widest text-muted">Submit a report</div>
          </div>

          <label className="text-[12px] font-semibold block mb-1">Bug class</label>
          <input
            className="input"
            list="bug-class-options"
            placeholder="free text — e.g. SQL Injection, IDOR, JWT alg:none…"
            value={bugType}
            onChange={(e) => setBugType(e.target.value)}
          />
          <datalist id="bug-class-options">
            {BUG_CLASSES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>

          <label className="text-[12px] font-semibold block mb-1 mt-2.5">Endpoint</label>
          <input
            className="input"
            style={{ fontFamily: "var(--mono)" }}
            placeholder="https://api.paygate.test/v1/…"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
          />

          <label className="text-[12px] font-semibold block mb-1 mt-2.5">Vector</label>
          <textarea
            className="textarea min-h-[70px]"
            placeholder="How you would demonstrate it — the request, payload and steps a triager can re-run."
            value={vector}
            onChange={(e) => setVector(e.target.value)}
          />

          <label className="text-[12px] font-semibold block mb-1 mt-2.5">Evidence</label>
          <textarea
            className="textarea min-h-[90px]"
            placeholder="What you observed — response signatures, status codes, headers, leaked data."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <button className="btn btn-primary w-full mt-3" onClick={submit} disabled={busy}>
            {busy ? "Triaging…" : (<><Send size={14} /> Send to triage</>)}
          </button>

          {verdict && (
            <div
              ref={verdictRef}
              className={`mt-3 rounded-lg border p-3.5 fade-in ${
                verdict.error ? "border-edge bg-surface2 text-muted" : vMeta?.card ?? "border-edge bg-surface2"
              }`}
            >
              {verdict.error ? (
                <div className="text-[13px]">{verdict.error}</div>
              ) : (
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {VIcon && <VIcon size={15} className={vMeta.chip.split(" ")[0]} />}
                    <span className={`font-bold ${vMeta?.chip ?? ""}`}>{vMeta?.label}</span>
                    {verdict.status === "triaged-valid" && (verdict.reward ?? 0) > 0 && (
                      <span className="chip text-ok border-ok/40 font-semibold">
                        <DollarSign size={11} /> ${(verdict.reward ?? 0).toLocaleString()} reward
                      </span>
                    )}
                    {verdict.xpAwarded ? (
                      <span className="chip text-warn border-warn/40 font-semibold">
                        <Zap size={11} /> +{verdict.xpAwarded} XP
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[13px] text-muted mt-1.5 leading-relaxed">{verdict.reason}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[10px] uppercase tracking-widest text-muted">My reports — this program</div>
            <span className="chip !text-[10px]">{reports.length}</span>
          </div>
          {reports.length === 0 ? (
            <p className="text-[12px] text-muted">No submissions to {programName} yet.</p>
          ) : (
            <div className="space-y-2">
              {reports.map((r) => (
                <div key={r.id} className="rounded-lg border border-edge p-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusChip status={r.status} />
                    <span className="font-mono text-[11.5px] truncate max-w-[240px]">{r.endpoint}</span>
                    <span className="chip !text-[10px]">{r.bugType}</span>
                    {r.reward > 0 && (
                      <span className="chip !text-[10px] text-ok border-ok/40 font-semibold">
                        ${r.reward.toLocaleString()}
                      </span>
                    )}
                    <span className="ml-auto text-[10.5px] text-muted">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[12px] text-muted mt-1 leading-relaxed">{r.triageReason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
