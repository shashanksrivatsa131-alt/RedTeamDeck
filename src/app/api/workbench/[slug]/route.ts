import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp, answerMatches, normalizeAnswer } from "@/lib/xp";

/**
 * The unified workbench engine. All 7 graders live here, server-side only.
 * `check` specs are loaded from the DB and NEVER serialized to the client.
 * In-memory session state (terminal cwd/history, opsec picks) is per user+task.
 */

type SessionState = {
  terminal?: { history: string[]; cwd: string };
  opsec?: { picks: string[] };
};

const SESSIONS = new Map<string, SessionState>(); // `${userId}:${taskId}`

function mem(key: string): SessionState {
  let s = SESSIONS.get(key);
  if (!s) {
    s = {};
    SESSIONS.set(key, s);
  }
  return s;
}

// ───────────────────────── helpers ─────────────────────────

type Setup = {
  fs?: Record<string, string | string[]>;
  hosts?: Record<string, { hostname: string; os: string; ports: { port: number; service: string; version: string }[] }>;
  http?: Record<string, string>;
};

function normCmd(cmd: string) {
  return cmd.trim().replace(/\s+/g, " ").toLowerCase();
}

function shellCmdMatches(cmd: string, check: { all?: string[]; any?: string[] }): boolean {
  const n = normCmd(cmd);
  const all = (check.all ?? []).every((t) => n.includes(t.toLowerCase()));
  const any = (check.any ?? []).length === 0 ? true : (check.any ?? []).some((t) => n.includes(t.toLowerCase()));
  return all && any;
}

async function solveTask(userId: string, taskId: string, slug: string) {
  const task = await prisma.workbenchTask.findUnique({ where: { id: taskId } });
  if (!task || task.workbenchSlug !== slug) return { solved: false };
  const existing = await prisma.workbenchSolve.findUnique({
    where: { userId_taskId: { userId, taskId } },
  });
  if (existing) return { solved: true, xpAwarded: 0, already: true };
  const { awarded, total } = await awardXp(userId, `workbench:${taskId}`, task.xp, `Workbench task: ${task.title}`);
  await prisma.workbenchSolve.create({
    data: { userId, taskId, xpAwarded: awarded ? task.xp : 0 },
  }).catch(() => {});
  return { solved: true, xpAwarded: awarded ? task.xp : 0, total };
}

// ───────────────────────── terminal interpreter ─────────────────────────

function runShell(cmd: string, setup: Setup, state: { history: string[]; cwd: string }): string {
  const [prog, ...args] = cmd.trim().split(/\s+/);
  const resolve = (p: string) => {
    if (!p) return state.cwd;
    if (p.startsWith("/")) return p.replace(/\/+$/, "") || "/";
    const base = state.cwd === "/" ? "" : state.cwd;
    const joined = `${base}/${p}`.replace(/\/+/g, "/");
    return joined.replace(/\/[^/]*$/, "") || "/";
  };
  const listDir = (dir: string): string | null => {
    const d = setup.fs?.[dir];
    if (Array.isArray(d)) return d.join("  ");
    return null;
  };
  const readTarget = (p: string): string | null => {
    if (setup.fs?.[p] && typeof setup.fs[p] === "string") return setup.fs[p] as string;
    return null;
  };

  switch (prog) {
    case "": return "";
    case "help":
      return [
        "available: ls, cd, pwd, cat, grep, find, nmap, curl, echo, whoami, id, history, clear",
        "files and services are scenario data — explore freely.",
      ].join("\n");
    case "whoami": return "operator";
    case "id": return "uid=1000(operator) gid=1000(operator) groups=1000(operator),27(sudo)";
    case "pwd": return state.cwd;
    case "history": return state.history.map((h, i) => `${i + 1}  ${h}`).join("\n");
    case "echo": return args.join(" ");
    case "ls": {
      const dir = args.filter((a) => !a.startsWith("-"))[0];
      const target = dir ? resolve(dir) : state.cwd;
      const listing = listDir(target);
      if (listing === null) return `ls: cannot access '${target}': No such file or directory`;
      return listing === "" ? "(empty)" : listing;
    }
    case "cd": {
      const target = args[0] ? resolve(args[0]) : "/home/operator";
      if (listDir(target) === null && readTarget(target) === null) return `cd: ${target}: No such file or directory`;
      state.cwd = target;
      return "";
    }
    case "cat": {
      if (!args[0]) return "cat: missing operand";
      const t = resolve(args[0]);
      const content = readTarget(t);
      return content ?? `cat: ${t}: No such file or directory`;
    }
    case "grep": {
      const pattern = args[0]?.replace(/^["']|["']$/g, "") ?? "";
      const file = args[1] ? resolve(args[1]) : "";
      const content = readTarget(file);
      if (content === null) return `grep: ${file}: No such file or directory`;
      const rx = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const lines = content.split("\n").filter((l) => rx.test(l));
      return lines.length ? lines.join("\n") : "(no matches)";
    }
    case "find": {
      const start = resolve(args[0] ?? "/");
      const hits: string[] = [];
      for (const k of Object.keys(setup.fs ?? {})) {
        if (k.startsWith(start)) hits.push(k);
      }
      return hits.length ? hits.join("\n") : "(no results)";
    }
    case "nmap": {
      const target = args.find((a) => /^\d+\.\d+\.\d+\.\d+$/.test(a)) ?? "";
      const host = setup.hosts?.[target];
      if (!host) return `nmap: failed to resolve ${target || "(no target)"} — check your target argument.`;
      const full = args.some((a) => a === "-p-" || a === "-p" || /1-65535/.test(a));
      const ports = full
        ? host.ports
        : host.ports.filter((p) => [20, 21, 22, 23, 25, 53, 80, 110, 111, 135, 139, 143, 443, 445, 993, 995, 1723, 3306, 3389, 5900, 8080].includes(p.port));
      const shown = ports.sort((a, b) => a.port - b.port);
      const out = [
        `Starting Nmap 7.94 ( https://nmap.org )`,
        `Nmap scan report for ${host.hostname} (${target})`,
        `Host is up (0.0011s latency).`,
        `Not shown: ${(full ? 65535 : 65535 - shown.length) - 0} filtered tcp ports (no-response)`,
        ...shown.map((p) => `${String(p.port).padEnd(6)}/tcp open  ${p.service.padEnd(8)} ${p.version}`),
        "",
        `Nmap done: 1 IP address (1 host up) scanned in ${(full ? 12.4 : 0.6).toFixed(1)} seconds`,
      ];
      return out.join("\n");
    }
    case "curl": {
      const url = (args.find((a) => a.startsWith("http")) ?? args[0] ?? "").replace(/'"/g, "");
      const hit = Object.keys(setup.http ?? {}).find((k) => k === url);
      if (hit) return setup.http![hit];
      return `curl: (7) Couldn't connect to server — url '${url}' not in this scenario.`;
    }
    default:
      return `${prog}: command not found — type help for the scenario command list.`;
  }
}

// ───────────────────────── virtual shop app (repeater) ─────────────────────────

function shopApp(method: string, rawPath: string, headers: Record<string, string>, body: string): { status: number; statusText: string; body: string } {
  const H = (k: string) => (headers[k.toLowerCase()] ?? headers[k] ?? "");
  const R = (status: number, statusText: string, b: string) => ({ status, statusText, body: b });
  // The origin router decodes percent-escapes and collapses duplicate slashes
  // BEFORE routing (the edge WAF, simulated below, inspects the RAW path).
  let path = rawPath;
  try {
    path = decodeURIComponent(rawPath).replace(/\/+/g, "/");
  } catch {
    /* malformed escape — keep raw path */
  }
  if (method === "GET" && path === "/api/shop/admin/stats") {
    // edge WAF: blocks any request whose RAW path contains the /admin rule
    if (rawPath.toLowerCase().includes("/admin")) {
      return R(403, "Forbidden", JSON.stringify({ error: "blocked by edge WAF: raw path matches the /admin rule", hint: "the edge inspects the raw path bytes; the origin router decodes percent-escapes after the edge decision" }));
    }
    return R(200, "OK", JSON.stringify({ route: "admin/stats", uptime_days: 412, tenants: 1042, internal_stats_token: "ASTAT-4f2b" }, null, 2));
  }
  if (method === "GET" && path === "/") {
    return R(200, "OK", "TrainApp 2.1 — shop home. Public routes: /api/shop/products, /api/shop/orders/{id}");
  }
  if (method === "GET" && path === "/api/shop/products") {
    return R(200, "OK", JSON.stringify([{ id: 1, name: "Range Hoodie", price: 39 }, { id: 2, name: "Lockpick Set (trainer)", price: 24 }], null, 2));
  }
  if (method === "GET" && /^\/api\/shop\/orders\/\d+$/.test(path)) {
    const id = path.split("/").pop();
    if (id === "1041") {
      return R(200, "OK", JSON.stringify({ id: 1041, tenant: "tenant-1041", items: 2, total: 63 }, null, 2));
    }
    if (id === "1042") {
      return R(200, "OK", JSON.stringify({ id: 1042, tenant: "tenant-9331", items: 5, total: 431, note: "PII: 9331 Mockingbird Ln" }, null, 2));
    }
    return R(404, "Not Found", JSON.stringify({ error: `order ${id} not found` }));
  }
  if (method === "GET" && path === "/api/shop/config") {
    if (H("x-debug-mode") === "1") {
      return R(200, "OK", JSON.stringify({ debug: true, internal_key: "DBGKEY-91f3", db_pool: 4 }, null, 2));
    }
    return R(403, "Forbidden", JSON.stringify({ error: "config endpoint is admin-only — set the internal X-Debug-Mode header to 1 to develop locally" }));
  }
  if (method === "POST" && path === "/api/auth/login") {
    let pass = "";
    try {
      pass = JSON.parse(body || "{}").password ?? "";
    } catch {}
    const taut = /['"`]\s*(or|)\s*(['"`]?\s*[\d\w]+\s*['"`]?\s*=\s*['"`]?\s*[\d\w]+)/i.test(pass) && /--|#|\/\*/.test(pass);
    if (taut || /or\s+1\s*=\s*1/i.test(pass)) {
      return R(200, "OK", JSON.stringify({ role: "admin", message: "welcome, admin", mfa: "disabled-for-demo" }, null, 2));
    }
    return R(401, "Unauthorized", JSON.stringify({ error: "invalid credentials" }));
  }
  if (method === "GET" && path === "/api/shop/export") {
    if ((H("accept") || "").includes("xml")) {
      return R(200, "OK", `<?xml version="1.0"?>\n<orders tenant="9331" count="1042">\n  <order id="1041" total="63"/>\n  <order id="1042" total="431"/>\n</orders>`);
    }
    return R(200, "OK", JSON.stringify({ exported: "json", orders: 1042 }, null, 2));
  }
  if (method === "OPTIONS" && path === "/api/shop") {
    return R(204, "No Content", "");
  }
  return R(404, "Not Found", JSON.stringify({ error: `no route: ${method} ${path}` }));
}

function parseRequest(raw: string): { method: string; path: string; headers: Record<string, string>; body: string } | null {
  const [head, ...rest] = raw.split(/\r?\n\r?\n/);
  if (!head) return null;
  const lines = head.split(/\r?\n/);
  const m = lines[0]?.match(/^([A-Z]+)\s+(\S+)\s+HTTP/i);
  if (!m) return null;
  const headers: Record<string, string> = {};
  for (const l of lines.slice(1)) {
    const i = l.indexOf(":");
    if (i > 0) headers[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim();
  }
  return { method: m[1].toUpperCase(), path: m[2].split("?")[0], headers, body: rest.join("\n\n") };
}

// ───────────────────────── purple matcher ─────────────────────────

type SigmaRule = { logsource?: string; conditions: { field: string; op: "contains" | "equals" | "startswith"; value: string }[] };
type KEvent = { id: number; [k: string]: unknown };

function sigmaMatches(rule: SigmaRule, events: KEvent[]): number[] {
  return events
    .filter((e) => {
      if (rule.logsource && String(e.source ?? "") !== rule.logsource && rule.logsource !== "any") {
        // logsource filter only when event has a source field
        if (e.source !== undefined && String(e.source) !== rule.logsource) return false;
      }
      return rule.conditions.every((c) => {
        const v = String(e[c.field] ?? "");
        const val = c.value.toLowerCase();
        switch (c.op) {
          case "contains": return v.toLowerCase().includes(val);
          case "equals": return v.toLowerCase() === val;
          case "startswith": return v.toLowerCase().startsWith(val);
        }
      });
    })
    .map((e) => e.id);
}

function parseKql(query: string, events: KEvent[]): { error?: string; matched: number[] } | { error: string; matched?: number[] } {
  const parts = query.split("|").map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return { error: "empty query" };
  if (!/^DeviceProcessEvents$/i.test(parts[0])) return { error: `unknown table '${parts[0]}' — use DeviceProcessEvents` };
  let working = [...events];
  let summarized: { key: string; count: number; ids: number[] }[] | null = null;
  let sumField = "";
  for (const step of parts.slice(1)) {
    if (/^summarize/i.test(step)) {
      const m = step.match(/summarize\s+count\s*=?\s*count\(\)?\s*by\s+(\w+)/i) ?? step.match(/summarize\s+count\(\)\s*by\s+(\w+)/i);
      if (!m) return { error: "summarize must look like: summarize count=count() by <field>" };
      sumField = m[1];
      const by = new Map<string, { count: number; ids: number[] }>();
      for (const e of working) {
        const k = String((e as Record<string, unknown>)[sumField] ?? "-");
        const cur = by.get(k) ?? { count: 0, ids: [] };
        cur.count++;
        cur.ids.push(e.id);
        by.set(k, cur);
      }
      summarized = [...by.entries()].map(([key, v]) => ({ key, count: v.count, ids: v.ids }));
      working = [];
    } else if (/^where/i.test(step)) {
      if (summarized) {
        const m = step.match(/where\s+(\w+)\s*(>|>=|<|<=|==)\s*(\d+)/i);
        if (!m) return { error: "post-summarize where must compare count to a number" };
        const [, f, op, n] = m;
        if (f.toLowerCase() !== "count") return { error: `post-summarize filter must be on count, not '${f}'` };
        summarized = summarized.filter((s) => {
          if (op === ">") return s.count > +n;
          if (op === ">=") return s.count >= +n;
          if (op === "<") return s.count < +n;
          if (op === "<=") return s.count <= +n;
          return s.count === +n;
        });
      } else {
        const m = step.match(/where\s+(\w+)\s*(==|=~|contains)\s*"([^"]*)"/i);
        if (!m) return { error: `cannot parse where clause: '${step}'` };
        const [, f, opRaw, v] = m;
        const op = opRaw.toLowerCase();
        working = working.filter((e) => {
          const actual = String((e as Record<string, unknown>)[f] ?? "");
          if (op === "==" || op === "=~") {
            return op === "=~" ? actual.toLowerCase() === v.toLowerCase() : actual === v;
          }
          return actual.toLowerCase().includes(v.toLowerCase());
        });
      }
    } else if (/^project/i.test(step)) {
      continue; // projection does not filter — accepted and ignored
    } else {
      return { error: `unsupported operator: '${step}'` };
    }
  }
  if (summarized) {
    return { matched: summarized.flatMap((s) => s.ids) };
  }
  return { matched: working.map((e) => e.id) };
}

// ───────────────────────── soceng scorer ─────────────────────────

function scoreEmail(
  fields: { fromName: string; subject: string; body: string; linkText?: string; linkUrl?: string },
  setup: { persona?: string; spamWords?: string[] }
) {
  const spamWordList = setup.spamWords ?? [];
  const psychHits: string[] = [];
  const spamHits: string[] = [];
  let psych = 0;
  let spam = 0;

  const authority = ["manager", "it ", "security", "cfo", "cto", "director", "helpdesk", "support", "admin", "officer", "hr "];
  const urgency = ["today", "immediately", "by end of", "deadline", "before", "expires", "urgent", "asap", "within"];
  const personaWords = (setup.persona ?? "").toLowerCase().split(/[^a-zæøå0-9]+/).filter((w) => w.length > 3);

  const hay = `${fields.fromName} ${fields.subject} ${fields.body}`.toLowerCase();
  if (authority.some((a) => hay.includes(a))) { psych += 25; psychHits.push("authority cue (+25)"); }
  if (urgency.some((u) => hay.includes(u))) { psych += 20; psychHits.push("urgency cue (+20)"); }
  const nameHit = personaWords.find((w) => ["dana", "ravi", "alex", "reception"].some((n) => w.startsWith(n)) && hay.includes(w));
  if (nameHit) { psych += 15; psychHits.push("target personalization (+15)"); }
  if (fields.body.trim().length > 120) { psych += 10; psychHits.push("believable length (+10)"); }
  if (/\b(payroll|finance|invoice|migration|courier|password reset|mfa|auth)\b/i.test(fields.body)) { psych += 10; psychHits.push("contextual specificity (+10)"); }
  psych = Math.min(100, psych);

  if (spamWordList.some((w) => fields.subject.toLowerCase().includes(w) || fields.body.toLowerCase().includes(w))) {
    spam += 20; spamHits.push("known spam phrase (+20)");
  }
  const caps = fields.subject.split(/\s+/).filter((w) => w.length > 2 && w === w.toUpperCase() && /[A-Z]/.test(w));
  if (caps.length) { spam += 15; spamHits.push("shouting caps (+15)"); }
  if ((fields.subject.match(/!/g) ?? []).length > 1) { spam += 10; spamHits.push("exclamation burst (+10)"); }
  if (fields.linkText && fields.linkUrl && !fields.linkUrl.toLowerCase().includes(fields.linkText.toLowerCase().split(/\s+/)[0]?.replace(/[^a-z0-9]/gi, "").toLowerCase() || "@@")) {
    // soft signal only
  }
  if (fields.subject.length > 70) { spam += 10; spamHits.push("long subject (+10)"); }
  if (fields.linkText && fields.linkUrl) {
    const host = fields.linkUrl.replace(/^https?:\/\//, "").split("/")[0].toLowerCase();
    const t = fields.linkText.toLowerCase();
    const hostWords = host.split(/[.\-]/).filter((w) => w.length > 3);
    if (!hostWords.some((w) => t.includes(w)) && !t.includes("portal") && !t.includes("reset") && !t.includes("verify")) {
      spam += 15; spamHits.push("link text/URL mismatch (+15)");
    }
  }
  spam = Math.min(100, spam);
  return { psych, spam, psychHits, spamHits };
}

// ───────────────────────── route ─────────────────────────

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const body = await req.json().catch(() => null);
  const taskId = String(body?.taskId ?? "");
  const action = String(body?.action ?? "");
  if (!taskId || !action) return NextResponse.json({ error: "Bad request." }, { status: 400 });

  const task = await prisma.workbenchTask.findUnique({ where: { id: taskId } });
  if (!task || task.workbenchSlug !== slug) return NextResponse.json({ error: "Unknown task." }, { status: 404 });
  const setup = JSON.parse(task.setup) as Setup & Record<string, unknown>;
  const check = JSON.parse(task.check) as Record<string, unknown>;
  const solved = await prisma.workbenchSolve.findUnique({ where: { userId_taskId: { userId: user.id, taskId } } });
  const key = `${user.id}:${taskId}`;

  // ---- TERMINAL ----
  if (slug === "terminal") {
    const st = mem(key);
    st.terminal ??= { history: [], cwd: "/home/operator" };
    if (action === "exec") {
      const cmd = String(body?.cmd ?? "");
      const output = runShell(cmd, setup, st.terminal);
      st.terminal.history.push(cmd);
      let solvedInfo: Record<string, unknown> | undefined;
      if (check.type === "shell-cmd" && shellCmdMatches(cmd, check as { all?: string[]; any?: string[] })) {
        solvedInfo = await solveTask(user.id, taskId, slug);
      }
      return NextResponse.json({ output, ...(solvedInfo ?? {}) });
    }
    if (action === "reset") {
      SESSIONS.delete(key);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  // ---- REPEATER ----
  if (slug === "repeater") {
    if (action === "forward") {
      const parsed = parseRequest(String(body?.raw ?? ""));
      if (!parsed) return NextResponse.json({ error: "Unparseable request — needs a METHOD /path HTTP/1.1 first line." }, { status: 400 });
      const resp = shopApp(parsed.method, parsed.path, parsed.headers, parsed.body);
      let solvedInfo: Record<string, unknown> | undefined;
      if (check.type === "forward-contains" && typeof check.needle === "string" && resp.body.includes(check.needle)) {
        solvedInfo = await solveTask(user.id, taskId, slug);
      }
      const headerLines = Object.entries(resp).map(([k, v]) => `${k}: ${v}`).join("\n");
      return NextResponse.json({ response: `HTTP/1.1 ${resp.status} ${resp.statusText}\nServer: TrainApp/2.1\nContent-Type: application/json\n\n${resp.body}`, solvedInfo });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  // ---- PATCHER ----
  if (slug === "patcher") {
    if (action === "run") {
      const code = String(body?.code ?? "");
      const tests = (check.tests ?? []) as { name: string; must?: string[]; mustNot?: string[] }[];
      const results = tests.map((t) => {
        const mustOk = (t.must ?? []).every((m) => code.includes(m));
        const mustNotOk = (t.mustNot ?? []).every((m) => !code.includes(m));
        return { name: t.name, passed: mustOk && mustNotOk };
      });
      const allPassed = results.every((r) => r.passed) && results.length > 0;
      let solvedInfo: Record<string, unknown> | undefined;
      if (allPassed) solvedInfo = await solveTask(user.id, taskId, slug);
      return NextResponse.json({ results, allPassed, ...(solvedInfo ?? {}) });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  // ---- OPSEC ----
  if (slug === "opsec") {
    if (!user && action === "state") {
      // anonymous read-only peek — no secrets in a state summary, keeps console clean
      const phasesAnon = (setup.phases ?? []) as { actions: unknown[] }[];
      return NextResponse.json({ chosen: [], progress: 0, noise: 0, missionDone: false, quiet: true });
    }
    const st = mem(key);
    st.opsec ??= { picks: [] };
    const phases = (setup.phases ?? []) as { name: string; actions: { id: string; label: string; progress: number; noise: number }[] }[];
    if (action === "pick") {
      const actionId = String(body?.actionId ?? "");
      const phase = phases[(st.opsec.picks.length) as number];
      const act = phase?.actions.find((a) => a.id === actionId);
      if (!act) return NextResponse.json({ error: "That action is not available in the current phase." }, { status: 400 });
      st.opsec.picks.push(actionId);
      return NextResponse.json({ phase: st.opsec.picks.length, action: { id: act.id, label: act.label, progress: act.progress, noise: act.noise } });
    }
    if (action === "state" || action === "evaluate") {
      const chosen = st.opsec.picks.map((pid) => {
        for (const ph of phases) {
          const a = ph.actions.find((x) => x.id === pid);
          if (a) return { phase: ph.name, ...a };
        }
        return null;
      }).filter(Boolean) as { phase: string; id: string; label: string; progress: number; noise: number }[];
      const progress = chosen.reduce((s, c) => s + c.progress, 0);
      const noise = chosen.reduce((s, c) => s + c.noise, 0);
      const missionDone = progress >= (check.needProgress as number);
      const quiet = noise <= (check.maxNoise as number);
      let solvedInfo: Record<string, unknown> | undefined;
      if (missionDone && quiet && action === "evaluate") {
        solvedInfo = await solveTask(user.id, taskId, slug);
      }
      return NextResponse.json({
        chosen, progress, noise,
        needProgress: check.needProgress, maxNoise: check.maxNoise,
        missionDone, quiet,
        verdict: missionDone ? (quiet ? "objective achieved, budget respected" : "objective achieved but the SOC saw you") : "mission incomplete — finish all phases",
        ...(solvedInfo ?? {}),
      });
    }
    if (action === "reset") {
      SESSIONS.delete(key);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  // ---- PURPLE ----
  if (slug === "purple") {
    const events = (setup.events ?? []) as KEvent[];
    const mustMatch = (check.mustMatch ?? []) as number[];
    const mustNotMatch = (check.mustNotMatch ?? []) as number[];
    let matched: number[] = [];
    if (action === "sigma") {
      const rule = body?.rule as SigmaRule;
      if (!rule || !Array.isArray(rule.conditions)) return NextResponse.json({ error: "Bad rule." }, { status: 400 });
      matched = sigmaMatches(rule, events);
    } else if (action === "kql") {
      const q = String(body?.query ?? "");
      const res = parseKql(q, events);
      if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
      matched = res.matched ?? [];
    } else {
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    }
    const hits = mustMatch.every((id) => matched.includes(id));
    const falsePositives = mustNotMatch.filter((id) => matched.includes(id));
    const solvedNow = hits && falsePositives.length === 0;
    let solvedInfo: Record<string, unknown> | undefined;
    if (solvedNow) solvedInfo = await solveTask(user.id, taskId, slug);
    return NextResponse.json({
      matched,
      hitAllTargets: hits,
      falsePositives,
      solved: solvedNow,
      feedback: solvedNow ? "the rule fires on exactly the malicious rows" : falsePositives.length ? `rule is too broad — it also fires on benign rows ${falsePositives.join(", ")}` : "rule misses one or more malicious rows",
      ...(solvedInfo ?? {}),
    });
  }

  // ---- SOCENG ----
  if (slug === "soceng") {
    if (action === "send") {
      const fields = body?.fields as { fromName: string; subject: string; body: string; linkText?: string; linkUrl?: string };
      if (!fields?.subject || !fields?.body) return NextResponse.json({ error: "Fill the subject and body." }, { status: 400 });
      const scores = scoreEmail(fields, setup as { persona?: string; spamWords?: string[] });
      const minPsych = check.minPsych as number;
      const maxSpam = check.maxSpam as number;
      const solvedNow = scores.psych >= minPsych && scores.spam <= maxSpam;
      let solvedInfo: Record<string, unknown> | undefined;
      if (solvedNow) solvedInfo = await solveTask(user.id, taskId, slug);
      return NextResponse.json({
        ...scores,
        minPsych, maxSpam,
        solved: solvedNow,
        verdict: solvedNow
          ? "delivered and convincing — the target clicked"
          : scores.psych < minPsych
            ? `psych score ${scores.psych}/${minPsych} — the lure is not convincing enough`
            : `spam score ${scores.spam} over the gateway budget ${maxSpam} — the gateway ate it`,
        ...(solvedInfo ?? {}),
      });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  // ---- BINARY ----
  if (slug === "binary") {
    if (action === "pattern") {
      const len = Math.min(4096, Math.max(8, Number(body?.length) || 64));
      const UP = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const LOW = "abcdefghijklmnopqrstuvwxyz";
      const out: string[] = [];
      for (let u = 0; u < 26 && out.length < len; u++) {
        for (let l = 0; l < 26 && out.length < len; l++) {
          for (let d = 0; d < 10 && out.length < len; d++) {
            out.push(UP[u], LOW[l], String(d));
          }
        }
      }
      return NextResponse.json({ pattern: out.join("").slice(0, len) });
    }
    if (action === "answer") {
      const value = String(body?.value ?? "");
      const accepted = (check.accepted ?? []) as string[];
      const correct = answerMatches(value, accepted);
      if (!correct) return NextResponse.json({ correct: false });
      const solvedInfo = await solveTask(user.id, taskId, slug);
      return NextResponse.json({ correct: true, ...(solvedInfo ?? {}) });
    }
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  return NextResponse.json({ error: `Unknown workbench '${slug}'.` }, { status: 404 });
}
