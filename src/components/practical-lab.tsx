"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Terminal } from "lucide-react";

/**
 * PracticalLab — an interactive, simulated lab console for practical
 * (task-completion) exam & assessment questions. The candidate explores a
 * virtual environment (files + tool output defined per question), completes
 * the task, captures the flag, and submits it in the question's answer box.
 *
 * The environment payload is public by design — the flag is DISCOVERED by
 * exploring (exactly like a HTB box), while the canonical answer spec stays
 * server-side and is graded there.
 */

export type LabSystem = {
  host: string;
  user?: string; // user you land as via ssh
  os?: string;
  motd?: string;
  files?: Record<string, string>;
  commands?: Record<string, string>;
};

export type PracticalEnv = {
  host: string;
  user: string;
  os?: string;
  motd?: string;
  files: Record<string, string>;
  commands?: Record<string, string>;
  systems?: LabSystem[]; // extra hosts reachable via ssh
};

export type PracticalPayload = {
  brief: string;
  task: string;
  format: string;
  env: PracticalEnv;
};

type Line = { kind: "in" | "out" | "err" | "sys"; text: string };

const HELP = `commands: help  clear  history  pwd  whoami  id  hostname  uname  env
           ls [-la] [path]   cd <path>   cat <file>   head/tail <file>
           grep <pattern> <file>   find <path> -name <pattern>
           ssh <user>@<host>   sudo <command>   exit
scenario tools (nmap, curl, dig, hydra, ...) answer exactly as invoked —
try the commands the task brief suggests. filesystem + tool output are
simulated for this lab; explore until you capture the flag.`;

function normPath(p: string, cwd: string, user: string): string {
  let path = p.trim();
  if (path === "" || path === "~") path = `/home/${user}`;
  else if (path.startsWith("~/")) path = `/home/${user}/${path.slice(2)}`;
  else if (!path.startsWith("/")) path = `${cwd === "/" ? "" : cwd}/${path}`;
  const parts: string[] = [];
  for (const seg of path.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  return "/" + parts.join("/");
}

function globToRegex(g: string): RegExp {
  const esc = g.replace(/[.+^${}()|[\]\\?]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, ".");
  return new RegExp(`^${esc}$`, "i");
}

export function PracticalLab({ env, height = 340 }: { env: PracticalEnv; height?: number }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [sysIdx, setSysIdx] = useState(0); // 0 = primary, N = env.systems[N-1]
  const [cwd, setCwd] = useState("/");
  const histRef = useRef<string[]>([]);
  const [histPos, setHistPos] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sys = useMemo(() => {
    if (sysIdx === 0) {
      return { host: env.host, user: env.user, os: env.os ?? "linux", motd: env.motd, files: env.files, commands: env.commands ?? {} };
    }
    const s = env.systems?.[sysIdx - 1];
    return s
      ? { host: s.host, user: s.user ?? "user", os: s.os ?? "linux", motd: s.motd, files: s.files ?? {}, commands: s.commands ?? {} }
      : { host: env.host, user: env.user, os: env.os ?? "linux", motd: undefined, files: env.files, commands: env.commands ?? {} };
  }, [sysIdx, env]);

  useEffect(() => {
    const banner: Line[] = [];
    if (sys.motd) banner.push({ kind: "sys", text: sys.motd });
    banner.push({ kind: "sys", text: `connected — ${sys.user}@${sys.host} · type 'help' for available commands` });
    setLines(banner);
    setCwd(sysIdx === 0 ? "/" : `/home/${sys.user}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sysIdx]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const home = `/home/${sys.user}`;
  const prompt = `${sys.user}@${sys.host}:${cwd === home ? "~" : cwd.startsWith(home) ? "~" + cwd.slice(home.length) : cwd}$`;

  function out(text: string) {
    setLines((l) => [...l, { kind: "out", text }]);
  }
  function err(text: string) {
    setLines((l) => [...l, { kind: "err", text }]);
  }

  function listDir(dir: string): { dirs: string[]; files: string[] } {
    const prefix = dir === "/" ? "/" : dir + "/";
    const entries = new Set<string>();
    for (const f of Object.keys(sys.files)) {
      if (f === dir || !f.startsWith(prefix)) continue;
      const rest = f.slice(prefix.length);
      if (rest === "") continue;
      const slash = rest.indexOf("/");
      if (slash === -1) entries.add(rest);
      else entries.add(rest.slice(0, slash) + "/");
    }
    const all = [...entries].sort();
    return { dirs: all.filter((e) => e.endsWith("/")), files: all.filter((e) => !e.endsWith("/")) };
  }

  function run(raw: string) {
    const cmd = raw.trim();
    setLines((l) => [...l, { kind: "in", text: `${prompt} ${cmd}` }]);
    if (cmd === "") return;
    histRef.current.push(cmd);
    setHistPos(null);

    const [name, ...args] = cmd.split(/\s+/);
    const rest = args.join(" ");
    const resolve = (p: string) => normPath(p, cwd, sys.user);

    // ---- custom scenario commands: exact match, then longest prefix ----
    const custom = (): string | null => {
      const c = sys.commands ?? {};
      if (c[cmd] !== undefined) return c[cmd];
      let best: string | null = null;
      for (const k of Object.keys(c)) {
        if (cmd.startsWith(k + " ") && (best === null || k.length > best.length)) best = k;
      }
      return best !== null ? c[best] : null;
    };

    switch (name) {
      case "help":
        out(HELP);
        return;
      case "clear":
        setLines([]);
        return;
      case "history":
        histRef.current.forEach((h, i) => out(`${String(i + 1).padStart(3)}  ${h}`));
        return;
      case "pwd":
        out(cwd);
        return;
      case "whoami":
        out(sys.user);
        return;
      case "id":
        out(`uid=1000(${sys.user}) gid=1000(${sys.user}) groups=1000(${sys.user}),27(sudo)`);
        return;
      case "hostname":
        out(sys.host);
        return;
      case "uname":
        out(
          args.includes("-a")
            ? `Linux ${sys.host} 5.15.0-91-generic #101-Ubuntu SMP x86_64 GNU/Linux`
            : `Linux`
        );
        return;
      case "env":
        out(
          `SHELL=/bin/bash\nUSER=${sys.user}\nPWD=${cwd}\nHOME=${home}\nHOSTNAME=${sys.host}\nPATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`
        );
        return;
      case "ls": {
        const flagIdx = args.findIndex((a) => a.startsWith("-"));
        const target = resolve(args.filter((a) => !a.startsWith("-"))[0] ?? cwd);
        if (sys.files[target] !== undefined) {
          out(target.split("/").pop() ?? target);
          return;
        }
        const { dirs, files } = listDir(target);
        if (dirs.length + files.length === 0 && target !== "/") {
          err(`ls: cannot access '${target}': No such file or directory`);
          return;
        }
        out([...dirs, ...files].join("   "));
        return;
      }
      case "cd": {
        const target = resolve(rest || `~`);
        const { dirs, files } = listDir(target);
        const isFile = sys.files[target] !== undefined;
        if (target !== "/" && dirs.length + files.length === 0 && !isFile) {
          err(`cd: ${rest}: No such file or directory`);
          return;
        }
        if (isFile) {
          err(`cd: ${rest}: Not a directory`);
          return;
        }
        setCwd(target);
        return;
      }
      case "cat": {
        if (!rest) {
          err("cat: missing operand");
          return;
        }
        const f = sys.files[resolve(rest)];
        if (f === undefined) {
          err(`cat: ${rest}: No such file or directory`);
          return;
        }
        out(f);
        return;
      }
      case "head":
      case "tail": {
        const nIdx = args.findIndex((a) => a === "-n");
        const n = nIdx !== -1 ? Math.max(1, parseInt(args[nIdx + 1] ?? "10", 10) || 10) : 10;
        const file = args.filter((a, i) => a !== "-n" && i !== nIdx + 1 && !a.startsWith("-n"))[0] ?? "";
        const f = sys.files[resolve(file)];
        if (f === undefined) {
          err(`${name}: ${file || "missing operand"}: No such file or directory`);
          return;
        }
        const ls = f.split("\n");
        out((name === "head" ? ls.slice(0, n) : ls.slice(-n)).join("\n"));
        return;
      }
      case "grep": {
        const dashI = args.includes("-i");
        const pos = args.filter((a) => !a.startsWith("-"));
        if (pos.length < 2) {
          err("usage: grep [-i] <pattern> <file>");
          return;
        }
        const file = pos[pos.length - 1];
        const pat = pos.slice(0, -1).join(" ").replace(/^["']|["']$/g, "");
        const f = sys.files[resolve(file)];
        if (f === undefined) {
          err(`grep: ${file}: No such file or directory`);
          return;
        }
        const re = new RegExp(pat, dashI ? "i" : "");
        const hits = f.split("\n").filter((l) => re.test(l));
        out(hits.length ? hits.join("\n") : `(no matches for '${pat}')`);
        return;
      }
      case "find": {
        const nIdx = args.indexOf("-name");
        const start = resolve(args[0]?.startsWith("-") ? cwd : args[0] ?? cwd);
        const pat = nIdx !== -1 ? args[nIdx + 1] ?? "*" : "*";
        const re = globToRegex(pat);
        const hits = Object.keys(sys.files)
          .filter((f) => f === start || f.startsWith(start === "/" ? "/" : start + "/"))
          .filter((f) => re.test(f.split("/").pop() ?? ""))
          .sort();
        out(hits.length ? hits.join("\n") : `(nothing matching '${pat}' under ${start})`);
        return;
      }
      case "ssh": {
        const target = rest.replace(/^([a-z0-9_.-]+)@/, "");
        if (!target) {
          err("usage: ssh <user>@<host>");
          return;
        }
        const idx = (env.systems ?? []).findIndex((s) => s.host === target);
        if (idx !== -1) {
          setSysIdx(idx + 1);
          return;
        }
        if (target === env.host) {
          setSysIdx(0);
          return;
        }
        err(`ssh: connect to host ${target} port 22: Connection refused`);
        return;
      }
      case "exit":
      case "logout":
        if (sysIdx !== 0) {
          out("logout");
          setSysIdx(0);
        } else {
          out("logout — console session persists until you leave the question");
        }
        return;
      case "sudo": {
        if (!rest) {
          err("usage: sudo <command>");
          return;
        }
        const c = sys.commands ?? {};
        if (c["sudo " + rest] !== undefined) {
          out(c["sudo " + rest]);
          return;
        }
        if (c[rest] !== undefined) {
          out(`[sudo] running as root:\n${c[rest]}`);
          return;
        }
        err(`[sudo] password for ${sys.user}: *******\n${sys.user} is not in the sudoers file. This incident will be reported.`);
        return;
      }
      default: {
        const c = custom();
        if (c !== null) {
          out(c);
          return;
        }
        err(`${name}: command not found — try 'help'`);
        return;
      }
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      run(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const h = histRef.current;
      if (h.length === 0) return;
      const next = histPos === null ? h.length - 1 : Math.max(0, histPos - 1);
      setHistPos(next);
      setInput(h[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const h = histRef.current;
      if (histPos === null) return;
      const next = histPos + 1;
      if (next >= h.length) {
        setHistPos(null);
        setInput("");
      } else {
        setHistPos(next);
        setInput(h[next]);
      }
    }
  }

  return (
    <div className="rounded-lg border border-edge overflow-hidden">
      <div className="flex items-center gap-1.5 px-3 h-8 border-b border-edge bg-surface2 text-[11px] text-muted">
        <Terminal size={11} /> lab console — {sys.user}@{sys.host} · simulated environment
      </div>
      <div
        ref={scrollRef}
        className="p-3 overflow-y-auto font-mono text-[12px] leading-relaxed bg-[#0a0c10] cursor-text"
        style={{ height }}
        onClick={() => inputRef.current?.focus()}
      >
        {lines.map((l, i) => (
          <pre
            key={i}
            className={`whitespace-pre-wrap break-words ${
              l.kind === "in" ? "text-foreground" : l.kind === "err" ? "text-accent" : l.kind === "sys" ? "text-ok" : "text-muted"
            }`}
          >
            {l.text}
          </pre>
        ))}
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[12px] font-mono text-ok shrink-0 select-none">{prompt}</span>
          <input
            ref={inputRef}
            className="flex-1 bg-transparent outline-none border-none font-mono text-[12px] text-foreground caret-accent"
            value={input}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            aria-label="Lab console input"
          />
        </div>
      </div>
    </div>
  );
}
