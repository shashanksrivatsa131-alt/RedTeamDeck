/**
 * Model Council — multi-agent orchestration engine (v4).
 *
 * One operator question → one topic classification → a panel of frontier-model
 * personas (each its own doctrine + system prompt) answering IN PARALLEL via
 * the platform's z-ai inference engine → a neutral Chairman synthesis pass.
 * Optionally grounded in live internet search (shared corpus, fetched once).
 *
 * Modes:
 *  - council    : 3 complementary seats auto-picked by the topic router
 *  - roundtable : 5 seats — the topic panel plus two extras
 *  - duel       : 2 adversarial seats (offense doctrine vs defense doctrine)
 *
 * Every session + seat answer is persisted (CouncilSession / CouncilMessage)
 * and the operator's first XP award per session is idempotent. All failures
 * degrade gracefully: a seat that errors or times out is reported as such and
 * the rest of the council still convenes.
 */
import prisma from "@/lib/prisma";
import { awardXp } from "@/lib/xp";
import { getZai, webSearch, ENGINE_UNAVAILABLE_HINT } from "@/lib/intel-ai";
import {
  MODEL_BY_KEY,
  CHAIR_PROMPT,
  classifyTopic,
  TOPIC_PANELS,
  roundtablePanel,
  DUEL_PAIRS,
} from "@/lib/models";

export type CouncilMode = "council" | "roundtable" | "duel";

export type CouncilSeatResult = {
  key: string;
  name: string;
  role: string;
  accent: string;
  vendor: string;
  ok: boolean;
  content: string;
  reason?: string;
  latencyMs: number;
};

export type CouncilResult = {
  ok: boolean;
  sessionId?: number;
  topic: string;
  mode: CouncilMode;
  searched: boolean;
  seats: CouncilSeatResult[];
  chair: { ok: boolean; content: string; reason?: string };
  sources: { url: string; name: string; host: string }[];
  xp?: { awarded: boolean; total: number };
  reason?: string;
};

const SEAT_TIMEOUT_MS = 75_000;

// ───────────────────────── rate limiting ─────────────────────────

const lastCouncil: Map<string, number> = new Map();

/** Per-user council throttle: one convening every 20 seconds. */
export function councilAllowed(userId: string): { allowed: boolean; waitSeconds: number } {
  const now = Date.now();
  const prev = lastCouncil.get(userId);
  if (prev && now - prev < 20_000) {
    return { allowed: false, waitSeconds: Math.ceil((20_000 - (now - prev)) / 1000) };
  }
  lastCouncil.set(userId, now);
  return { allowed: true, waitSeconds: 0 };
}

// ───────────────────────── helpers ─────────────────────────

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${label} timed out`)), ms)),
  ]);
}

function panelFor(mode: CouncilMode, topic: string, duelPair?: number): string[] {
  if (mode === "duel") {
    const idx = typeof duelPair === "number" && duelPair >= 0 && duelPair < DUEL_PAIRS.length ? duelPair : 0;
    return [...DUEL_PAIRS[idx]];
  }
  if (mode === "roundtable") return roundtablePanel(topic as never);
  return [...TOPIC_PANELS[topic as never] ?? TOPIC_PANELS.general];
}

const RECENCY_RE = /latest|recent|current|right now|this (week|month|year|quarter)|today|202[4-7]|new (cve|exploit|technique|report|research)/i;

function shouldSearch(topic: string, question: string): boolean {
  if (topic === "intel" || topic === "osint") return true;
  if (topic === "detection") return true;
  return RECENCY_RE.test(question);
}

async function complete(system: string, user: string): Promise<string> {
  const zai = await getZai();
  if (!zai) throw new Error(ENGINE_UNAVAILABLE_HINT);
  const completion = await zai.chat.completions.create({
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    thinking: { type: "disabled" },
  });
  const content: string = completion?.choices?.[0]?.message?.content?.trim() ?? "";
  if (!content) throw new Error("empty completion");
  return content;
}

// ───────────────────────── main convening ─────────────────────────

export async function conveneCouncil(
  userId: string,
  rawQuestion: string,
  mode: CouncilMode = "council",
  duelPair?: number
): Promise<CouncilResult> {
  const question = (rawQuestion ?? "").trim().slice(0, 600);
  if (!question) {
    return { ok: false, topic: "general", mode, searched: false, seats: [], chair: { ok: false, content: "" }, sources: [], reason: "empty question" };
  }
  if (!["council", "roundtable", "duel"].includes(mode)) mode = "council";

  const topic = classifyTopic(question);
  const panelKeys = panelFor(mode, topic, duelPair).filter((k) => MODEL_BY_KEY.has(k));
  if (panelKeys.length === 0) {
    return { ok: false, topic, mode, searched: false, seats: [], chair: { ok: false, content: "" }, sources: [], reason: "no council seats available" };
  }

  // ── optional shared live-search corpus ──
  let corpus = "";
  let sources: CouncilResult["sources"] = [];
  const searched = shouldSearch(topic, question);
  if (searched) {
    try {
      const hits = await webSearch(question, 8);
      if (hits.length > 0) {
        corpus =
          "Live search results from the current public internet (shared with the whole council):\n\n" +
          hits
            .slice(0, 8)
            .map((h, i) => `[${i + 1}] ${h.name} (${h.host_name ?? "source"})${h.date ? ` — ${h.date}` : ""}\n${h.snippet}`)
            .join("\n\n") +
          "\n\n";
        sources = hits.slice(0, 8).map((h) => ({
          url: h.url,
          name: h.name,
          host: h.host_name ?? (() => { try { return new URL(h.url).hostname; } catch { return "internet"; } })(),
        }));
      }
    } catch {
      // search is optional — the council can convene without it
    }
  }

  // ── persist the session before inference (question is durable even on failure) ──
  const session = await prisma.councilSession.create({
    data: { userId, question, topic, mode, searched: searched && corpus !== "" },
  });

  // ── round 1: seats answer in parallel ──
  const seatPromises = panelKeys.map(async (key): Promise<CouncilSeatResult> => {
    const model = MODEL_BY_KEY.get(key)!;
    const started = Date.now();
    const duelFraming =
      mode === "duel"
        ? panelKeys.indexOf(key) === 0
          ? "\n\nDUEL FRAMING: you are the OFFENSE seat of this duel. Argue the strongest offensive case for the operator's question — then name the counter you most fear."
          : "\n\nDUEL FRAMING: you are the DEFENSE seat of this duel. Argue the strongest counter-case — detections, hardening, and why the offensive path fails — then concede only what is genuinely unstoppable."
        : "";
    try {
      const content = await withTimeout(
        complete(model.systemPrompt, `${corpus}Operator question: ${question}${duelFraming}`),
        SEAT_TIMEOUT_MS,
        model.name
      );
      return { key, name: model.name, role: model.role, accent: model.accent, vendor: model.vendor, ok: true, content, latencyMs: Date.now() - started };
    } catch (e: any) {
      return {
        key, name: model.name, role: model.role, accent: model.accent, vendor: model.vendor,
        ok: false, content: "", reason: String(e?.message ?? e).slice(0, 140), latencyMs: Date.now() - started,
      };
    }
  });
  const seats = await Promise.all(seatPromises);

  // persist seat answers (even failures, with reason in content)
  for (const [i, s] of seats.entries()) {
    await prisma.councilMessage.create({
      data: {
        sessionId: session.id, role: "model", modelKey: s.key,
        content: s.ok ? s.content : `[seat unavailable — ${s.reason ?? "error"}]`,
        latencyMs: s.latencyMs, round: 1,
      },
    });
  }

  const okSeats = seats.filter((s) => s.ok);
  if (okSeats.length === 0) {
    return {
      ok: false, sessionId: session.id, topic, mode, searched: sources.length > 0,
      seats, chair: { ok: false, content: "", reason: `no council seat could answer — ${ENGINE_UNAVAILABLE_HINT}` },
      sources,
    };
  }

  // ── round 2: the chair synthesizes ──
  const briefs = okSeats
    .map((s) => `— BRIEF FROM ${s.name} (${s.role}):\n${s.content}`)
    .join("\n\n");
  let chair: CouncilResult["chair"];
  try {
    const chairContent = await withTimeout(
      complete(
        CHAIR_PROMPT,
        `Operator question: ${question}\n\nTopic classified: ${topic}. Council mode: ${mode}.\n\n${briefs}\n\nSynthesize the council's consensus brief now.`
      ),
      SEAT_TIMEOUT_MS,
      "chairman"
    );
    chair = { ok: true, content: chairContent };
    await prisma.councilMessage.create({
      data: { sessionId: session.id, role: "chair", modelKey: "chair", content: chairContent, latencyMs: 0, round: 2 },
    });
  } catch (e: any) {
    chair = { ok: false, content: "", reason: String(e?.message ?? e).slice(0, 140) };
  }

  // ── idempotent XP award for the convening ──
  let xp: CouncilResult["xp"];
  try {
    xp = await awardXp(userId, `council:${session.id}`, 30, `Model Council ${mode} briefing`);
  } catch {
    xp = undefined;
  }

  return {
    ok: chair.ok || okSeats.length > 0,
    sessionId: session.id,
    topic,
    mode,
    searched: sources.length > 0,
    seats,
    chair,
    sources,
    xp,
  };
}

// ───────────────────────── roster + history for the UI ─────────────────────────

export async function councilStats(userId: string): Promise<{
  sessions: number;
  distinctModels: number;
  roundtables: number;
  duels: number;
  recent: { id: number; question: string; topic: string; mode: string; createdAt: string; seats: number }[];
}> {
  const [sessions, msgs, recentRows] = await Promise.all([
    prisma.councilSession.count({ where: { userId } }),
    prisma.councilMessage.findMany({ where: { session: { userId } }, select: { modelKey: true } }),
    prisma.councilSession.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);
  const distinct = new Set(msgs.map((m) => m.modelKey).filter((k) => k && k !== "chair"));
  const roundtables = await prisma.councilSession.count({ where: { userId, mode: "roundtable" } });
  const duels = await prisma.councilSession.count({ where: { userId, mode: "duel" } });
  return {
    sessions,
    distinctModels: distinct.size,
    roundtables,
    duels,
    recent: recentRows.map((r) => ({
      id: r.id,
      question: r.question.length > 90 ? r.question.slice(0, 90) + "…" : r.question,
      topic: r.topic,
      mode: r.mode,
      createdAt: r.createdAt.toISOString(),
      seats: 0,
    })),
  };
}
