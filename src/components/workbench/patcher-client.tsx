"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Editor, loader } from "@monaco-editor/react";
import {
  CheckCircle2, ChevronDown, ChevronUp, FileCode2, FlaskConical, Lightbulb, Play, RotateCcw, Trophy, XCircle, Zap,
} from "lucide-react";
import type { WorkbenchTaskPublic } from "./clients-props";

// Self-hosted monaco (offline-safe) served from public/monaco/vs.
loader.config({ paths: { vs: "/monaco/vs" } });

type RunResponse = {
  results?: { name?: string; passed?: boolean }[];
  allPassed?: boolean;
  solved?: boolean;
  xpAwarded?: number;
  already?: boolean;
  error?: string;
};

type EditorMode = "loading" | "ready" | "fallback";

/**
 * Monaco editor with a 4s dead-man switch: if monaco has not signalled life
 * (loader.init resolved / onMount / onValidate) within 4 seconds we swap in a
 * plain styled textarea carrying the same value/onChange so the UI never breaks.
 */
function CodeEditor({ value, language, onChange }: { value: string; language: string; onChange: (v: string) => void }) {
  const [mode, setMode] = useState<EditorMode>("loading");

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => {
      if (alive) setMode((m) => (m === "ready" ? m : "fallback"));
    }, 4000);
    loader.init().then(
      () => { if (alive) setMode((m) => (m === "fallback" ? m : "ready")); },
      () => { if (alive) setMode("fallback"); },
    );
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  if (mode === "fallback") {
    return (
      <textarea
        className="textarea"
        style={{
          fontFamily: "var(--mono)",
          minHeight: "300px",
          background: "var(--term-bg)",
          color: "var(--term-fg)",
          lineHeight: 1.6,
        }}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
      />
    );
  }

  return (
    <Editor
      value={value}
      language={language}
      theme="vs-dark"
      height="300px"
      options={{ minimap: { enabled: false }, fontSize: 12.5, scrollBeyondLastLine: false }}
      onChange={(v) => onChange(v ?? "")}
      onMount={() => setMode((m) => (m === "fallback" ? m : "ready"))}
      onValidate={() => setMode((m) => (m === "fallback" ? m : "ready"))}
      loading={
        <div className="flex items-center justify-center h-full text-[12px] text-muted" style={{ background: "var(--term-bg)" }}>
          loading editor…
        </div>
      }
    />
  );
}

export function PatcherClient({ tasks }: { tasks: WorkbenchTaskPublic[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(tasks[0]?.id ?? null);
  const [code, setCode] = useState<string>(String(tasks[0]?.setup?.code ?? ""));
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<{ name: string; passed: boolean }[]>([]);
  const [allPassed, setAllPassed] = useState(false);
  const [solve, setSolve] = useState<{ xpAwarded: number; already: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [extraSolved, setExtraSolved] = useState<string[]>([]);

  const current = tasks.find((t) => t.id === selectedId) ?? null;
  const solvedIds = useMemo(() => {
    const s = new Set(tasks.filter((t) => t.solved).map((t) => t.id));
    extraSolved.forEach((id) => s.add(id));
    return s;
  }, [tasks, extraSolved]);

  function selectTask(id: string) {
    const t = tasks.find((x) => x.id === id);
    if (!t || t.id === current?.id) return;
    setSelectedId(id);
    setCode(String(t.setup?.code ?? ""));
    setResults([]);
    setAllPassed(false);
    setSolve(null);
    setError(null);
  }

  async function runTests() {
    if (!current || running) return;
    setRunning(true);
    setError(null);
    setSolve(null);
    try {
      const res = await fetch("/api/workbench/patcher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: current.id, action: "run", code }),
      });
      const data = (await res.json()) as RunResponse;
      if (typeof data.error === "string") {
        setError(data.error);
        setResults([]);
        setAllPassed(false);
      } else {
        const rs = (Array.isArray(data.results) ? data.results : []).map((r) => ({
          name: String(r?.name ?? "test"),
          passed: Boolean(r?.passed),
        }));
        const passed = Boolean(data.allPassed) && rs.length > 0;
        setResults(rs);
        setAllPassed(passed);
        if (passed) {
          if (data.solved === true) {
            setSolve({ xpAwarded: Number(data.xpAwarded ?? 0), already: Boolean(data.already) });
            setExtraSolved((ids) => (ids.includes(current.id) ? ids : [...ids, current.id]));
            router.refresh();
          }
        }
      }
    } catch {
      setError("Network error — try again.");
    }
    setRunning(false);
  }

  function restoreOriginal() {
    if (!current) return;
    setCode(String(current.setup?.code ?? ""));
  }

  if (!current) {
    return <div className="card p-6 text-[13px] text-muted">No patcher tasks available yet.</div>;
  }

  const setup: { file?: string; language?: string; code?: string; failingTests?: string[] } = current.setup ?? {};
  const language = String(setup.language ?? "plaintext");
  const file = String(setup.file ?? "untitled");
  const failingTests: string[] = Array.isArray(setup.failingTests) ? setup.failingTests : [];
  const passedCount = results.filter((r) => r.passed).length;

  return (
    <div className="grid gap-3 lg:grid-cols-[240px_minmax(0,1fr)] items-start">
      {/* ── left: task selector rail + hints + failing tests ── */}
      <aside className="space-y-3 min-w-0">
        <div className="card p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2 px-1.5">
            <FileCode2 size={12} /> Tasks · {solvedIds.size}/{tasks.length} cleared
          </div>
          <div className="space-y-1">
            {tasks.map((t) => {
              const active = t.id === current.id;
              const solved = solvedIds.has(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => selectTask(t.id)}
                  className={`w-full text-left rounded-md px-2 py-1.5 flex items-center gap-2 border transition-colors ${
                    active ? "bg-accentsoft border-accent/30" : "border-transparent hover:bg-surface2"
                  }`}
                >
                  <span className="chip font-mono !px-1.5 !text-[10px] shrink-0">{t.id}</span>
                  <span className={`text-[12.5px] font-semibold truncate ${active ? "text-accent" : ""}`}>{t.title}</span>
                  {solved && <CheckCircle2 size={14} className="text-ok shrink-0 ml-auto" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* failing tests for the selected task */}
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5">
            <FlaskConical size={12} /> Failing tests · {current.id}
          </div>
          {failingTests.length > 0 ? (
            <ul className="space-y-1.5">
              {failingTests.map((name) => (
                <li key={name} className="flex items-start gap-2 text-[12.5px] text-accent leading-snug">
                  <XCircle size={13} className="text-accent shrink-0 mt-0.5" />
                  <span className="font-mono">{name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12px] text-muted">No failing tests recorded for this task.</p>
          )}
        </div>

        {/* hints accordion for the selected task */}
        <div className="card p-4">
          <button className="flex items-center gap-1.5 w-full text-left" onClick={() => setHintsOpen((o) => !o)}>
            {hintsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
              <Lightbulb size={12} /> Hints · {current.id}
            </span>
            <span className="chip !text-[10px] ml-auto">{current.hints.length}</span>
          </button>
          {hintsOpen && (
            current.hints.length > 0 ? (
              <ul className="mt-2.5 space-y-1.5">
                {current.hints.map((h, i) => (
                  <li key={i} className="text-[13px] rounded-md border border-warn/25 bg-warn/5 px-3 py-2 leading-relaxed">
                    <span className="font-bold text-warn mr-1.5">{i + 1}.</span>{h}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] text-muted mt-2">No hints for this task.</p>
            )
          )}
        </div>
      </aside>

      {/* ── main: mission + editor + test rig ── */}
      <div className="min-w-0 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="chip font-mono !px-1.5">{current.id}</span>
          <h2 className="text-lg font-black tracking-tight">{current.title}</h2>
          {solvedIds.has(current.id) && <span className="chip !text-ok !border-ok/40">cleared</span>}
          <span className="ml-auto flex gap-1.5">
            <span className="chip">{current.xp} XP</span>
          </span>
        </div>

        {/* mission card */}
        <div className="card p-4">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-2">Mission</div>
          <p className="text-[13.5px] leading-relaxed">{current.brief}</p>
        </div>

        {/* editor + test rig */}
        <div className="card p-4 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5">
            <div className="text-[10px] uppercase tracking-widest text-muted">Source</div>
            <div className="flex gap-1.5">
              <span className="chip font-mono !text-[10px]">{file}</span>
              <span className="chip !text-[10px]">{language}</span>
            </div>
          </div>

          <CodeEditor key={current.id} value={code} language={language} onChange={setCode} />

          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <button className="btn btn-primary" onClick={runTests} disabled={running}>
              <Play size={14} />
              {running ? "Running…" : "Run tests"}
            </button>
            <button className="btn btn-sm" onClick={restoreOriginal}>
              <RotateCcw size={13} /> Restore original
            </button>
            {error && <span className="text-[12px] text-accent font-semibold">{error}</span>}
          </div>

          {results.length > 0 && (
            <div className="mt-3 rounded-lg border border-edge bg-surface2 p-3 fade-in">
              <div className="text-[10px] uppercase tracking-widest text-muted mb-2">
                Test results · {passedCount}/{results.length} passing
              </div>
              <ul className="space-y-1.5">
                {results.map((r, i) => (
                  <li key={`${i}-${r.name}`} className="flex items-center gap-2 text-[13px]">
                    {r.passed
                      ? <CheckCircle2 size={14} className="text-ok shrink-0" />
                      : <XCircle size={14} className="text-accent shrink-0" />}
                    <span className="font-mono text-[12.5px]">{r.name}</span>
                    <span className={`ml-auto chip !text-[10px] ${r.passed ? "!text-ok !border-ok/40" : "!text-accent !border-accent/40"}`}>
                      {r.passed ? "pass" : "fail"}
                    </span>
                  </li>
                ))}
              </ul>
              {allPassed && (
                <div className="mt-3 rounded-lg border border-ok/40 bg-ok/5 p-3 flex items-center gap-2 flex-wrap font-bold text-[13px] text-ok">
                  <Trophy size={15} /> ALL TESTS GREEN
                  {solve && (
                    <span className="chip !text-warn !border-warn/40">
                      <Zap size={11} />
                      {solve.xpAwarded > 0 ? `+${solve.xpAwarded} XP` : "already cleared"}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
