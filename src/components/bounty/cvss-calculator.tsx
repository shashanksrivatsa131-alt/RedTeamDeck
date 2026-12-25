"use client";

import { useState } from "react";
import { Calculator, ChevronDown } from "lucide-react";

type MetricKey = "AV" | "AC" | "PR" | "UI" | "S" | "C" | "I" | "A";
type Metrics = Record<MetricKey, string>;

const METRICS: { key: MetricKey; label: string; options: { v: string; label: string }[] }[] = [
  {
    key: "AV",
    label: "Attack Vector",
    options: [
      { v: "N", label: "Network" },
      { v: "A", label: "Adjacent" },
      { v: "L", label: "Local" },
      { v: "P", label: "Physical" },
    ],
  },
  {
    key: "AC",
    label: "Attack Complexity",
    options: [
      { v: "L", label: "Low" },
      { v: "H", label: "High" },
    ],
  },
  {
    key: "PR",
    label: "Privileges Required",
    options: [
      { v: "N", label: "None" },
      { v: "L", label: "Low" },
      { v: "H", label: "High" },
    ],
  },
  {
    key: "UI",
    label: "User Interaction",
    options: [
      { v: "N", label: "None" },
      { v: "R", label: "Required" },
    ],
  },
  {
    key: "S",
    label: "Scope",
    options: [
      { v: "U", label: "Unchanged" },
      { v: "C", label: "Changed" },
    ],
  },
  {
    key: "C",
    label: "Confidentiality",
    options: [
      { v: "H", label: "High" },
      { v: "L", label: "Low" },
      { v: "N", label: "None" },
    ],
  },
  {
    key: "I",
    label: "Integrity",
    options: [
      { v: "H", label: "High" },
      { v: "L", label: "Low" },
      { v: "N", label: "None" },
    ],
  },
  {
    key: "A",
    label: "Availability",
    options: [
      { v: "H", label: "High" },
      { v: "L", label: "Low" },
      { v: "N", label: "None" },
    ],
  },
];

const DEFAULTS: Metrics = { AV: "N", AC: "L", PR: "N", UI: "N", S: "U", C: "N", I: "N", A: "N" };

const W_AV: Record<string, number> = { N: 0.85, A: 0.62, L: 0.55, P: 0.2 };
const W_AC: Record<string, number> = { L: 0.77, H: 0.44 };
const W_PR: Record<string, Record<string, number>> = {
  U: { N: 0.85, L: 0.62, H: 0.27 },
  C: { N: 0.85, L: 0.68, H: 0.5 },
};
const W_UI: Record<string, number> = { N: 0.85, R: 0.62 };
const W_CIA: Record<string, number> = { H: 0.56, L: 0.22, N: 0 };

/** CVSS v3.1 official roundup: smallest one-decimal value ≥ X. */
function roundup(x: number): number {
  return Math.ceil(x * 10) / 10;
}

function compute(m: Metrics) {
  // ISC = 1 − (1 − C)(1 − I)(1 − A)
  const isc = 1 - (1 - W_CIA[m.C]) * (1 - W_CIA[m.I]) * (1 - W_CIA[m.A]);
  // Impact Subscore: 6.42·ISC (S=U) or 7.52·(ISC−0.029) − 3.25·(ISC−0.02)^15 (S=C)
  const impact =
    m.S === "C"
      ? 7.52 * (isc - 0.029) - 3.25 * Math.pow(isc - 0.02, 15)
      : 6.42 * isc;
  // Exploitability Subscore: 8.22 · AV · AC · PR · UI (PR weighted by scope)
  const exploitability = 8.22 * W_AV[m.AV] * W_AC[m.AC] * W_PR[m.S][m.PR] * W_UI[m.UI];

  let score = 0;
  if (impact > 0) {
    score =
      m.S === "C"
        ? roundup(Math.min(1.08 * (impact + exploitability), 10))
        : roundup(Math.min(impact + exploitability, 10));
  }

  const severity =
    score === 0 ? "None" : score < 4 ? "Low" : score < 7 ? "Medium" : score < 9 ? "High" : "Critical";
  const vector = `CVSS:3.1/AV:${m.AV}/AC:${m.AC}/PR:${m.PR}/UI:${m.UI}/S:${m.S}/C:${m.C}/I:${m.I}/A:${m.A}`;
  return { score, severity, vector, impact: Math.max(0, impact), exploitability };
}

const SEV_CLASS: Record<string, string> = {
  None: "text-muted",
  Low: "text-info",
  Medium: "text-warn",
  High: "text-accent",
  Critical: "text-[#b00b69]",
};

const SCALE: { label: string; range: string }[] = [
  { label: "None", range: "0.0" },
  { label: "Low", range: "0.1 – 3.9" },
  { label: "Medium", range: "4.0 – 6.9" },
  { label: "High", range: "7.0 – 8.9" },
  { label: "Critical", range: "9.0 – 10.0" },
];

// Qualitative severity matrix (CVSS v3.1 spec appendix): impact rows ×
// exploitability columns → qualitative rating.
const MATRIX: { row: string; cells: string[] }[] = [
  { row: "High", cells: ["Medium", "High", "Critical"] },
  { row: "Medium", cells: ["Low", "Medium", "High"] },
  { row: "Low", cells: ["Low", "Low", "Medium"] },
];
const MATRIX_COLS = ["Low", "Medium", "High"];

export function CvssCalculator({
  collapsible = false,
  defaultOpen = true,
}: {
  collapsible?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(!collapsible || defaultOpen);
  const [m, setM] = useState<Metrics>(DEFAULTS);
  const r = compute(m);

  const header = (
    <div className="flex items-center gap-2.5 flex-wrap">
      <Calculator size={16} className="text-accent shrink-0" />
      <span className="text-[10px] uppercase tracking-widest text-muted">CVSS v3.1 calculator</span>
      <span className={`chip font-mono font-semibold ${SEV_CLASS[r.severity]} ml-auto`}>
        {r.score.toFixed(1)} · {r.severity}
      </span>
      {collapsible && (
        <ChevronDown size={14} className="text-muted transition-transform shrink-0" />
      )}
    </div>
  );

  return (
    <div className="card p-4">
      {collapsible ? (
        <button
          className={`w-full text-left group ${open ? "mb-3" : ""}`}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          {header}
        </button>
      ) : (
        <div className="mb-3">{header}</div>
      )}

      {open && (
        <div className="fade-in">
          {/* live score panel */}
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <div className={`text-[34px] leading-none font-black font-mono ${SEV_CLASS[r.severity]}`}>
              {r.score.toFixed(1)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                <span className={`chip font-semibold ${SEV_CLASS[r.severity]}`}>{r.severity}</span>
                <span className="chip">impact {r.impact.toFixed(1)}</span>
                <span className="chip">exploitability {r.exploitability.toFixed(1)}</span>
              </div>
              <div className="code-block !text-[11.5px] !py-2">{r.vector}</div>
            </div>
          </div>

          {/* metric selectors */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            {METRICS.map((g) => {
              const active = g.options.find((o) => o.v === m[g.key]);
              return (
                <div key={g.key} className="rounded-lg border border-edge p-2.5">
                  <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">
                    {g.label} <span className="font-mono opacity-70">({g.key})</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {g.options.map((o) => {
                      const isActive = m[g.key] === o.v;
                      return (
                        <button
                          key={o.v}
                          title={o.label}
                          onClick={() => setM({ ...m, [g.key]: o.v })}
                          className={`rounded-md border px-2 py-1 text-[11.5px] font-semibold font-mono transition-colors ${
                            isActive
                              ? "border-accent/40 bg-accentsoft text-accent"
                              : "border-edge text-muted hover:text-foreground hover:border-edge-strong"
                          }`}
                        >
                          {o.v}
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-[10.5px] text-muted mt-1.5">{active?.label ?? ""}</div>
                </div>
              );
            })}
          </div>

          {/* legends */}
          <div className="mt-4 grid gap-2.5 lg:grid-cols-2">
            <div className="rounded-lg border border-edge p-3">
              <div className="text-[10px] uppercase tracking-widest text-muted mb-2">Qualitative severity scale</div>
              <div className="flex flex-wrap gap-1.5">
                {SCALE.map((s) => (
                  <span
                    key={s.label}
                    className={`chip ${
                      r.severity === s.label ? `${SEV_CLASS[s.label]} font-semibold border-current` : ""
                    }`}
                  >
                    {s.label} · {s.range}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-lg border border-edge p-3">
              <div className="text-[10px] uppercase tracking-widest text-muted mb-2">
                Qualitative severity matrix — impact × exploitability
              </div>
              <table className="w-full text-[11.5px]">
                <thead>
                  <tr className="text-muted">
                    <th className="text-left font-medium">impact ↓</th>
                    {MATRIX_COLS.map((c) => (
                      <th key={c} className="font-medium px-2">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MATRIX.map((row) => (
                    <tr key={row.row} className="border-t border-edge">
                      <th className="text-left font-medium text-muted py-1">{row.row}</th>
                      {row.cells.map((c, i) => (
                        <td key={i} className={`text-center font-semibold py-1 ${SEV_CLASS[c]}`}>
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
