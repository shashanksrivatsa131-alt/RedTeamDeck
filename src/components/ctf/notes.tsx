"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, NotebookPen } from "lucide-react";

/** Operator notes — same drawer pattern as the academy workspace, saved via POST /api/notes. */
export function ArenaNotes({
  refType, refId, initial,
}: {
  refType: "ctf" | "machine";
  refId: string;
  initial: string;
}) {
  const [body, setBody] = useState(initial);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  async function save() {
    try {
      await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refType, refId, body }),
      });
      setSaved(new Date().toLocaleTimeString());
      setTimeout(() => setSaved(null), 2000);
    } catch {}
  }

  return (
    <div className="card p-4">
      <button className="flex items-center gap-1.5 w-full text-left" onClick={() => setOpen((o) => !o)}>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
          <NotebookPen size={12} /> Operator notes
        </span>
        {saved && <span className="chip !text-[10px] text-ok border-ok/40 ml-auto">saved {saved}</span>}
      </button>
      {open && (
        <div className="mt-2.5">
          <textarea
            className="textarea min-h-[120px]"
            style={{ fontFamily: "var(--mono)" }}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Method, payloads, findings — saved per challenge, per operator…"
          />
          <button className="btn btn-sm mt-2" onClick={save}>
            Save note
          </button>
        </div>
      )}
    </div>
  );
}
