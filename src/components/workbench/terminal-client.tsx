"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lightbulb, ListChecks, Terminal as TerminalIcon, Zap } from "lucide-react";
import type { Terminal } from "@xterm/xterm";
import type { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import type { WorkbenchTaskPublic } from "./clients-props";

const PROMPT = "operator@range:~$ ";
const FONT = '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const CLR_GRAY = "\x1b[90m";
const CLR_RED = "\x1b[31m";
const CLR_HEAD = "\x1b[1;38;5;203m";
const CLR_GREEN = "\x1b[1;32m";
const CLR_RESET = "\x1b[0m";

function writeln(t: Terminal, text: string = "") {
  t.write((text ?? "").replace(/\r?\n/g, "\r\n") + "\r\n");
}

function printPrompt(t: Terminal) {
  t.write(PROMPT);
}

function redrawLine(t: Terminal, line: string) {
  t.write("\r\x1b[2K");
  printPrompt(t);
  if (line) t.write(line);
}

function writeBanner(t: Terminal, task: WorkbenchTaskPublic) {
  t.write(`${CLR_HEAD}RED Shell${CLR_RESET} — synthetic range. \`${CLR_GRAY}help${CLR_RESET}\` for commands.\r\n\r\n`);
  t.write(`${CLR_GRAY}Mission ${task.id} — ${task.title}${CLR_RESET}\r\n`);
  t.write(`${CLR_GRAY}${task.brief}${CLR_RESET}\r\n\r\n`);
  printPrompt(t);
}

export function TerminalClient({ tasks: initialTasks }: { tasks: WorkbenchTaskPublic[] }) {
  const router = useRouter();
  const [taskId, setTaskId] = useState(
    () => initialTasks.find((t) => !t.solved)?.id ?? initialTasks[0]?.id ?? ""
  );
  const [locallySolved, setLocallySolved] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, number>>({});

  const tasks = initialTasks.map((t) => ({ ...t, solved: t.solved || !!locallySolved[t.id] }));
  const task = tasks.find((t) => t.id === taskId) ?? tasks[0] ?? null;
  const hintsShown = task ? (revealed[task.id] ?? 0) : 0;

  const hostRef = useRef<HTMLDivElement | null>(null);
  const termRef = useRef<Terminal | null>(null);
  const fitRef = useRef<FitAddon | null>(null);
  const taskRef = useRef(taskId);
  const initialTasksRef = useRef(initialTasks);
  const lineRef = useRef("");
  const historyRef = useRef<string[]>([]);
  const histPosRef = useRef(0);
  const busyRef = useRef(false);

  const markSolved = useCallback(
    (id: string) => {
      setLocallySolved((m) => ({ ...m, [id]: true }));
      router.refresh();
    },
    [router]
  );
  const markSolvedRef = useRef(markSolved);
  useEffect(() => {
    markSolvedRef.current = markSolved;
  }, [markSolved]);

  useEffect(() => {
    taskRef.current = taskId;
  }, [taskId]);

  // ── terminal lifecycle (xterm is imported dynamically: browser-only) ──
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let term: Terminal | null = null;
    let fit: FitAddon | null = null;

    const exec = async (t: Terminal, cmd: string) => {
      busyRef.current = true;
      try {
        const res = await fetch("/api/workbench/terminal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ taskId: taskRef.current, action: "exec", cmd }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data) {
          writeln(t, `${CLR_RED}${data?.error ?? "connection error — try again"}${CLR_RESET}`);
        } else {
          if (data.output) writeln(t, data.output);
          if (data.solved) {
            const note = data.already ? " (already solved)" : ` +${data.xpAwarded ?? 0} XP`;
            writeln(t);
            writeln(t, `${CLR_GREEN}TASK COMPLETE${note}${CLR_RESET}`);
            writeln(t);
            markSolvedRef.current(taskRef.current);
          }
        }
      } catch {
        writeln(t, `${CLR_RED}connection error — try again${CLR_RESET}`);
      }
      busyRef.current = false;
      printPrompt(t);
    };

    (async () => {
      const [{ Terminal: XTerm }, { FitAddon: Fit }] = await Promise.all([
        import("@xterm/xterm"),
        import("@xterm/addon-fit"),
      ]);
      if (disposed || !hostRef.current) return;
      term = new XTerm({
        fontFamily: FONT,
        fontSize: 13,
        cursorBlink: true,
        scrollback: 5000,
        theme: {
          background: "#0a0c0f",
          foreground: "#cfe3f5",
          cursor: "#ff4d4d",
          cursorAccent: "#0a0c0f",
          selectionBackground: "#2c3a4d",
          black: "#0a0c0f",
          red: "#ff4d4d",
          green: "#3ddc97",
          yellow: "#ffb224",
          blue: "#61a3ff",
          magenta: "#c792ea",
          cyan: "#56d4dd",
          white: "#e8eaef",
        },
      });
      fit = new Fit();
      term.loadAddon(fit);
      term.open(host);
      fit.fit();
      termRef.current = term;
      fitRef.current = fit;
      term.focus();

      const first = initialTasksRef.current.find((t) => t.id === taskRef.current);
      if (first) writeBanner(term, first);

      term.onData((data) => {
        const t = term;
        if (!t || busyRef.current) return;
        if (data === "\r") {
          // Enter — submit the local line buffer
          const cmd = lineRef.current;
          t.write("\r\n");
          lineRef.current = "";
          if (cmd.trim()) {
            historyRef.current.push(cmd);
            histPosRef.current = historyRef.current.length;
            if (cmd.trim().toLowerCase() === "clear") {
              t.clear();
              printPrompt(t);
              return;
            }
            void exec(t, cmd);
            return;
          }
          printPrompt(t);
        } else if (data === "\x7f") {
          // Backspace
          if (lineRef.current.length > 0) {
            lineRef.current = lineRef.current.slice(0, -1);
            t.write("\b \b");
          }
        } else if (data === "\x03") {
          // Ctrl+C — cancel the current line
          t.write("^C\r\n");
          lineRef.current = "";
          histPosRef.current = historyRef.current.length;
          printPrompt(t);
        } else if (data === "\x0c") {
          // Ctrl+L — clear, keep the in-progress line
          t.clear();
          redrawLine(t, lineRef.current);
        } else if (data === "\x1b[A") {
          // Arrow up — step back through history
          if (histPosRef.current > 0) {
            histPosRef.current -= 1;
            lineRef.current = historyRef.current[histPosRef.current] ?? "";
            redrawLine(t, lineRef.current);
          }
        } else if (data === "\x1b[B") {
          // Arrow down — step forward through history
          if (histPosRef.current < historyRef.current.length) {
            histPosRef.current += 1;
            lineRef.current = historyRef.current[histPosRef.current] ?? "";
            redrawLine(t, lineRef.current);
          }
        } else if (data >= " " && data !== "\x7f") {
          // Printable character — echo and buffer
          lineRef.current += data;
          t.write(data);
        }
      });
    })();

    const onResize = () => fitRef.current?.fit();
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      window.removeEventListener("resize", onResize);
      term?.dispose();
      termRef.current = null;
      fitRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── task switching: reset the server session and re-banner ──
  function selectTask(id: string) {
    if (id === taskId) return;
    setTaskId(id);
    taskRef.current = id;
    const t = termRef.current;
    const next = tasks.find((x) => x.id === id);
    if (t && next) {
      t.reset();
      lineRef.current = "";
      histPosRef.current = historyRef.current.length;
      writeBanner(t, next);
    }
    fetch("/api/workbench/terminal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId: id, action: "reset" }),
    }).catch(() => {});
  }

  function revealHint() {
    if (!task || hintsShown >= task.hints.length) return;
    setRevealed((r) => ({ ...r, [task.id]: hintsShown + 1 }));
  }

  if (!task) {
    return (
      <div className="card p-4 text-muted">No tasks are staged for this workbench yet.</div>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
      {/* LEFT — mission rail, objective, hints */}
      <div className="space-y-3 min-w-0">
        <div className="card p-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5">
            <ListChecks size={12} /> Missions
          </div>
          <div className="space-y-1.5">
            {tasks.map((t) => {
              const active = t.id === task.id;
              return (
                <button
                  key={t.id}
                  onClick={() => selectTask(t.id)}
                  className={`w-full flex items-center gap-2 rounded-md border px-2.5 py-2 text-left transition-colors ${
                    active ? "border-accent/30 bg-accentsoft" : "border-transparent hover:bg-surface2"
                  }`}
                >
                  {t.solved ? (
                    <CheckCircle2 size={13} className="text-ok shrink-0" />
                  ) : (
                    <span className="chip font-mono !px-1.5 !text-[10px] shrink-0">{t.idx}</span>
                  )}
                  <span
                    className={`text-[12.5px] font-semibold truncate ${
                      active ? "text-foreground" : "text-muted"
                    }`}
                  >
                    {t.title}
                  </span>
                  <span className="ml-auto text-[11px] text-muted shrink-0">{t.xp} XP</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-3.5">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">Objective</div>
          <p className="text-[13px] leading-relaxed">{task.brief}</p>
          <div className="mt-2.5 flex gap-1.5 flex-wrap">
            <span className="chip font-mono !text-[10px]">{task.id}</span>
            <span className="chip !text-[10px]">
              <Zap size={11} /> {task.xp} XP
            </span>
            {task.solved && (
              <span className="chip !text-[10px] text-ok border-ok/40">solved</span>
            )}
          </div>
        </div>

        <div className="card p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
              <Lightbulb size={12} /> Hints
            </div>
            <span className="chip !text-[10px]">
              {hintsShown}/{task.hints.length}
            </span>
          </div>
          {hintsShown > 0 && (
            <ul className="space-y-1.5 mb-2">
              {task.hints.slice(0, hintsShown).map((h, i) => (
                <li
                  key={i}
                  className="text-[12.5px] rounded-md border border-warn/25 bg-warn/5 px-3 py-2 leading-relaxed"
                >
                  <span className="font-bold text-warn mr-1.5">{i + 1}.</span>
                  {h}
                </li>
              ))}
            </ul>
          )}
          {hintsShown < task.hints.length ? (
            <button className="btn btn-sm" onClick={revealHint}>
              Reveal hint {hintsShown + 1}
            </button>
          ) : (
            <p className="text-[12px] text-muted">
              {task.hints.length ? "All hints revealed." : "No hints for this mission."}
            </p>
          )}
        </div>
      </div>

      {/* RIGHT — the shell */}
      <div className="card overflow-hidden min-w-0">
        <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-edge">
          <TerminalIcon size={13} className="text-accent shrink-0" />
          <span className="text-[10px] uppercase tracking-widest text-muted">
            Red Shell — synthetic range
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            {task.solved && <span className="chip !text-[10px] text-ok border-ok/40">solved</span>}
            <span className="chip font-mono !text-[10px]">{task.id}</span>
          </span>
        </div>
        <div
          ref={hostRef}
          onClick={() => termRef.current?.focus()}
          className="h-[460px] bg-[#0a0c0f] px-3 py-2.5 cursor-text overflow-hidden"
        />
      </div>
    </div>
  );
}
