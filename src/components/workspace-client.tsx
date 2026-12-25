"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ChevronRight, Lightbulb, NotebookPen, CheckCircle2, Zap, EyeOff, GraduationCap,
  ChevronDown, ChevronUp, Trophy,
} from "lucide-react";
import { LessonBlocks, type TheoryBlock } from "@/components/lesson-blocks";

export type WorkspaceLesson = {
  id: string;
  idx: number;
  title: string;
  brief: string;
  theory: TheoryBlock[];
  task: { prompt: string; format: string; example: string };
  guidewalk: string[];
  xp: number;
  minutes: number;
};

type Mode = "guided" | "standard" | "pro";
const MODE_META: Record<Mode, { label: string; mult: number; icon: typeof EyeOff; desc: string }> = {
  guided: { label: "Guided", mult: 1, icon: GraduationCap, desc: "Walkthrough steps visible, hints 1-3 available." },
  standard: { label: "Standard", mult: 1.25, icon: ChevronRight, desc: "No walkthrough — hints available on demand." },
  pro: { label: "Pro", mult: 1.5, icon: EyeOff, desc: "No walkthrough, no hints. 1.5x XP." },
};

export function WorkspaceClient({
  lesson, course, prev, next, state, note,
}: {
  lesson: WorkspaceLesson;
  course: { slug: string; title: string; pathSlug: string; pathName: string };
  prev: { id: string; title: string; idx: number } | null;
  next: { id: string; title: string; idx: number } | null;
  state: { completed: boolean; mode: Mode; hintsUsed: number; attempts: number; xpAwarded: number };
  note: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(state.completed ? state.mode : (state.mode ?? "standard"));
  const [completed, setCompleted] = useState(state.completed);
  const [answer, setAnswer] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<{ correct: boolean; explain?: string; xpAwarded?: number; error?: string } | null>(null);
  const [hints, setHints] = useState<string[]>([]);
  const [hintsUsed, setHintsUsed] = useState(state.hintsUsed);
  const [noteBody, setNoteBody] = useState(note);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteSaved, setNoteSaved] = useState<string | null>(null);
  const [walkOpen, setWalkOpen] = useState(true);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [result]);

  function switchMode(m: Mode) {
    if (completed) return;
    setMode(m);
    fetch("/api/academy/mode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: lesson.id, mode: m }),
    }).catch(() => {});
  }

  async function submit() {
    if (!answer.trim() || checking) return;
    setChecking(true);
    setResult(null);
    try {
      const res = await fetch("/api/academy/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: lesson.id, answer }),
      });
      const data = await res.json();
      setResult(data);
      if (data.correct) {
        setCompleted(true);
        router.refresh();
      }
    } catch {
      setResult({ correct: false, error: "Network error — try again." });
    }
    setChecking(false);
  }

  async function unlockHint() {
    if (hintsUsed >= 3) return;
    try {
      const res = await fetch("/api/academy/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: lesson.id }),
      });
      const data = await res.json();
      if (data.hint) {
        setHints((h) => [...h, data.hint]);
        setHintsUsed((n) => n + 1);
      }
    } catch {}
  }

  async function saveNote() {
    try {
      await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refType: "lesson", refId: lesson.id, body: noteBody }),
      });
      setNoteSaved(new Date().toLocaleTimeString());
      setTimeout(() => setNoteSaved(null), 2000);
    } catch {}
  }

  const xpMult = MODE_META[mode].mult;
  const xpNow = Math.round((lesson.xp * xpMult) / 10) * 10;

  return (
    <div>
      {/* Breadcrumb + header */}
      <Link href={`/academy/${course.pathSlug}/${course.slug}`} className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> {course.title}
      </Link>
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="chip font-mono !px-1.5">L{lesson.idx}</span>
        <h1 className="text-xl font-black tracking-tight">{lesson.title}</h1>
        {completed && <span className="chip text-ok border-ok/40">cleared · +{state.xpAwarded || xpNow} XP</span>}
        <span className="ml-auto flex gap-1.5">
          <span className="chip">{lesson.minutes} min</span>
          <span className="chip">{lesson.xp} XP base</span>
        </span>
      </div>

      {/* Mode selector */}
      <div className="card p-1 mb-4 grid grid-cols-3 gap-1">
        {(Object.keys(MODE_META) as Mode[]).map((m) => {
          const meta = MODE_META[m];
          const active = mode === m;
          const disabled = completed;
          return (
            <button
              key={m}
              onClick={() => switchMode(m)}
              disabled={disabled}
              title={meta.desc}
              className={`rounded-md px-2 py-2 text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                active ? "bg-accentsoft text-accent border border-accent/30" : "text-muted hover:text-foreground"
              } ${disabled ? "opacity-60 cursor-default" : ""}`}
            >
              <meta.icon size={13} />
              {meta.label}
              <span className="text-[10px] opacity-70">×{meta.mult}</span>
            </button>
          );
        })}
      </div>

      {/* Split screen */}
      <div className="workspace-grid gap-3">
        {/* LEFT: theory */}
        <div className="card p-5 min-w-0">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-2.5">Theory & worked examples</div>
          <div className="prose-red">
            <LessonBlocks blocks={lesson.theory} />
          </div>
          {mode === "guided" && (
            <div className="mt-4 rounded-lg border border-info/30 bg-surface2 p-3.5">
              <button className="flex items-center gap-1.5 w-full text-left" onClick={() => setWalkOpen((o) => !o)}>
                <ChevronDown size={14} className={`text-info transition-transform ${walkOpen ? "" : "-rotate-90"}`} />
                <span className="text-[12px] font-bold text-info">Guided walkthrough</span>
              </button>
              {walkOpen && (
                <ol className="list-decimal pl-5 mt-2 space-y-1.5 text-[13px] text-muted">
                  {lesson.guidewalk.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: console */}
        <div className="min-w-0 space-y-3">
          <div className="card p-4">
            <div className="text-[10px] uppercase tracking-widest text-muted mb-2">Task</div>
            <p className="text-[13.5px] leading-relaxed">{lesson.task.prompt}</p>
            <div className="mt-3 space-y-1 text-[12px] text-muted">
              <div><span className="font-semibold text-foreground">Format:</span> {lesson.task.format}</div>
              <div><span className="font-semibold text-foreground">Example:</span> {lesson.task.example}</div>
            </div>
          </div>

          <div className="card p-4">
            <div className="text-[10px] uppercase tracking-widest text-muted mb-2.5">Submit</div>
            <div className="flex gap-2">
              <input
                className="input"
                style={{ fontFamily: "var(--mono)" }}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder={completed ? "solved" : "your answer…"}
                disabled={completed}
              />
              <button className="btn btn-primary shrink-0" onClick={submit} disabled={completed || checking}>
                {checking ? "Checking…" : completed ? <CheckCircle2 size={15} /> : "Submit"}
              </button>
            </div>

            {result && (
              <div ref={resultRef} className={`mt-3 rounded-lg border p-3 fade-in ${
                result.error ? "border-edge bg-surface2 text-muted" :
                result.correct ? "border-ok/40 bg-ok/5" : "border-accent/40 bg-accentsoft"
              }`}>
                {result.error && <div className="text-[13px]">{result.error}</div>}
                {result.correct ? (
                  <div>
                    <div className="flex items-center gap-2 font-bold text-ok">
                      <Trophy size={15} /> Correct — lesson cleared
                      {result.xpAwarded ? <span className="chip text-warn border-warn/40"><Zap size={11} /> +{result.xpAwarded} XP</span> : null}
                    </div>
                    <p className="text-[13px] text-muted mt-1.5 leading-relaxed">{result.explain}</p>
                  </div>
                ) : (
                  <div className="text-[13px] text-accent font-semibold">
                    Not the expected value — re-read the theory and the data in the task.
                  </div>
                )}
              </div>
            )}
            {completed && !result && (
              <div className="mt-3 rounded-lg border border-ok/40 bg-ok/5 p-3 flex items-center gap-2 text-ok font-bold text-[13px]">
                <CheckCircle2 size={15} /> Lesson complete — head to the next unit.
              </div>
            )}
          </div>

          {/* Hint drawer */}
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
                <Lightbulb size={12} /> Hint drawer
              </div>
              <span className="chip !text-[10px]">{hintsUsed}/3 unlocked</span>
            </div>
            {hints.length > 0 && (
              <ul className="mt-2.5 space-y-1.5">
                {hints.map((h, i) => (
                  <li key={i} className="text-[13px] rounded-md border border-warn/25 bg-warn/5 px-3 py-2 leading-relaxed">
                    <span className="font-bold text-warn mr-1.5">{i + 1}.</span>{h}
                  </li>
                ))}
              </ul>
            )}
            {mode === "pro" ? (
              <p className="text-[12px] text-muted mt-2">Pro mode — hints are disabled.</p>
            ) : hintsUsed >= 3 ? (
              <p className="text-[12px] text-muted mt-2">All hints unlocked.</p>
            ) : (
              <button className="btn btn-sm mt-2.5" onClick={unlockHint}>
                Unlock hint {hintsUsed + 1}
              </button>
            )}
          </div>

          {/* Notes drawer */}
          <div className="card p-4">
            <button className="flex items-center gap-1.5 w-full text-left" onClick={() => setNoteOpen((o) => !o)}>
              {noteOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
                <NotebookPen size={12} /> Operator notes
              </span>
              {noteSaved && <span className="chip !text-[10px] text-ok border-ok/40 ml-auto">saved {noteSaved}</span>}
            </button>
            {noteOpen && (
              <div className="mt-2.5">
                <textarea
                  className="textarea min-h-[120px]"
                  style={{ fontFamily: "var(--mono)" }}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Method, payloads, findings — saved per lesson, per operator…"
                />
                <button className="btn btn-sm mt-2" onClick={saveNote}>Save note</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Prev / next */}
      <div className="flex items-center justify-between gap-2 mt-5">
        {prev ? (
          <Link href={`/academy/${course.pathSlug}/${course.slug}/${prev.id}`} className="btn btn-sm max-w-[42%]">
            <ChevronDown size={13} className="rotate-90 shrink-0" />
            <span className="truncate">L{prev.idx} · {prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/academy/${course.pathSlug}/${course.slug}/${next.id}`} className="btn btn-sm btn-primary max-w-[42%] ml-auto">
            <span className="truncate">L{next.idx} · {next.title}</span>
            <ChevronRight size={13} className="shrink-0" />
          </Link>
        ) : (
          <Link href={`/academy/${course.pathSlug}/${course.slug}/assessment`} className="btn btn-sm btn-primary">
            Take the assessment <ChevronRight size={13} />
          </Link>
        )}
      </div>
    </div>
  );
}
