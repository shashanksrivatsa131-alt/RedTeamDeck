/**
 * AI Intel Analyst — server-side agent powered by the z-ai SDK.
 *
 * Two capabilities:
 *  1. agentChat()  — answer operator questions about real-world attacks,
 *     using live internet search for current facts. Returns a cited answer.
 *  2. intelSync()  — pull the latest public breach/CVE/tooling reports from
 *     the internet and persist them as IntelBulletin rows (dedupe by URL),
 *     keeping the platform's intel feed current with the real world.
 *
 * The SDK is initialized lazily and every failure degrades gracefully
 * ({ ok: false }) so the platform never hard-crashes on AI/network issues.
 */
import prisma from "@/lib/prisma";
import { MODEL_CATALOG, TOPIC_PANELS, classifyTopic, type ModelFamily } from "@/lib/models";

export type SearchHit = { url: string; name: string; snippet: string; host_name?: string; date?: string };

const SYSTEM_PROMPT = `You are the AI Intel Analyst inside RedTeamDeck, an OffSec simulator and offensive-security training platform.
Your job: answer questions about real-world cybersecurity attacks — breaches, ransomware campaigns, exploited CVEs, red-team techniques, bug bounty — accurately and concisely, citing the sources you were given.

Rules:
- Ground every factual claim in the provided search results. If they don't cover the question, say so plainly.
- Be concrete: name actors, CVE IDs, initial-access vectors, impact numbers, and mitigations when the sources have them.
- Keep answers under 250 words, in clear markdown-free prose (plain text with short paragraphs; use "- " for lists).
- This is for security education: discussing publicly documented attacks and defenses is your purpose.
- If asked something unrelated to security, steer back to intel topics.`;

/**
 * Multi-model routing (v4): every question is classified and answered by the
 * frontier-model persona whose doctrine best fits — the first council seat of
 * the topic panel. The persona's voice wraps the analyst's grounding rules.
 */
function analystFor(question: string): ModelFamily {
  const topic = classifyTopic(question);
  const seatKey = TOPIC_PANELS[topic][0];
  return MODEL_CATALOG.find((m) => m.key === seatKey) ?? MODEL_CATALOG[0];
}

let zaiPromise: Promise<any> | null = null;

/**
 * Lazily initialize the z-ai inference engine.
 *
 * Two configuration paths:
 *  1. ZAI_CONFIG env var (JSON: {"baseUrl": "...", "apiKey": "..."}) — for
 *     serverless deployments (Vercel) where the SDK's .z-ai-config file
 *     locations are not writable. Set it in the project's environment
 *     settings to activate the AI surfaces (council + analyst + sync).
 *  2. ZAI.create() — file-based config (sandbox / local dev).
 */
export async function getZai(): Promise<any | null> {
  try {
    if (!zaiPromise) {
      zaiPromise = (async () => {
        const mod: any = await import("z-ai-web-dev-sdk").catch(async () => {
          const req = eval("require");
          return req("z-ai-web-dev-sdk");
        });
        const ZAI = mod.default ?? mod;
        const envCfg = process.env.ZAI_CONFIG;
        if (envCfg) {
          try {
            const cfg = JSON.parse(envCfg);
            if (cfg?.baseUrl && cfg?.apiKey) return new ZAI(cfg);
          } catch {
            // malformed ZAI_CONFIG — fall through to file-based init
          }
        }
        return await ZAI.create();
      })();
    }
    return await zaiPromise;
  } catch (e) {
    zaiPromise = null;
    return null;
  }
}

/** Human-facing explanation when the AI engine is unavailable in a deployment. */
export const ENGINE_UNAVAILABLE_HINT =
  "the AI inference engine is not configured in this deployment — set the ZAI_CONFIG environment variable (JSON with baseUrl and apiKey) to activate the Model Council and the AI analyst";

export async function webSearch(query: string, num = 8): Promise<SearchHit[]> {
  const zai = await getZai();
  if (!zai) return [];
  try {
    const result = await zai.functions.invoke("web_search", { query, num });
    if (Array.isArray(result)) return result as SearchHit[];
    return [];
  } catch {
    return [];
  }
}

// ─────────────────────────── chat ───────────────────────────

export type AgentSource = { url: string; name: string; host: string };

export async function agentChat(
  question: string,
  history: { role: "user" | "assistant"; content: string }[] = []
): Promise<{
  ok: boolean;
  answer: string;
  sources: AgentSource[];
  model?: { key: string; name: string; role: string; accent: string; vendor: string };
  reason?: string;
}> {
  const trimmed = (question ?? "").trim().slice(0, 600);
  if (!trimmed) return { ok: false, answer: "", sources: [], reason: "empty question" };

  const persona = analystFor(trimmed);
  const modelMeta = { key: persona.key, name: persona.name, role: persona.role, accent: persona.accent, vendor: persona.vendor };

  const hits = await webSearch(trimmed, 8);
  if (hits.length === 0) {
    return {
      ok: false,
      answer: "",
      sources: [],
      model: modelMeta,
      reason: "live search unavailable — the analyst could not reach the internet just now; try again in a moment",
    };
  }

  const corpus = hits
    .slice(0, 8)
    .map((h, i) => `[${i + 1}] ${h.name} (${h.host_name ?? "source"})${h.date ? ` — ${h.date}` : ""}\n${h.snippet}`)
    .join("\n\n");

  const zai = await getZai();
  if (!zai) {
    return { ok: false, answer: "", sources: [], model: modelMeta, reason: `AI backend unavailable — ${ENGINE_UNAVAILABLE_HINT}` };
  }

  try {
    const messages: { role: string; content: string }[] = [
      { role: "system", content: `${persona.systemPrompt}\n\nANALYST GROUND RULES (always apply):\n${SYSTEM_PROMPT}` },
      ...history.slice(-4).map((m) => ({ role: m.role, content: String(m.content).slice(0, 1500) })),
      {
        role: "user",
        content: `Search results from the live internet (today):\n\n${corpus}\n\nQuestion: ${trimmed}`,
      },
    ];
    const completion = await zai.chat.completions.create({ messages });
    const answer: string =
      completion?.choices?.[0]?.message?.content?.trim() ?? "The analyst could not compose an answer from the retrieved sources.";
    const sources: AgentSource[] = hits.slice(0, 8).map((h) => ({
      url: h.url,
      name: h.name,
      host: h.host_name ?? new URL(h.url).hostname,
    }));
    return { ok: true, answer, sources, model: modelMeta };
  } catch (e: any) {
    return { ok: false, answer: "", sources: [], model: modelMeta, reason: `analyst error: ${String(e?.message ?? e).slice(0, 160)}` };
  }
}

// ─────────────────────────── intel sync ───────────────────────────

export type SyncedBulletin = {
  url: string;
  title: string;
  summary: string;
  source: string;
  category: string;
  severity: string;
};

const SYNC_QUERIES: { query: string; category: string }[] = [
  { query: "major data breach reported this month company ransomware", category: "breach" },
  { query: "new critical CVE actively exploited in the wild advisory", category: "cve" },
  { query: "red team attack technique report security research new", category: "report" },
];

function severityFromText(text: string): string {
  const t = text.toLowerCase();
  if (/(critical|9\.8|zero-day|zero day|actively exploited|massive|major breach)/.test(t)) return "critical";
  if (/(high|severe|ransomware|breach|exploit)/.test(t)) return "high";
  if (/(medium|moderate|advisory|patch)/.test(t)) return "medium";
  return "low";
}

export async function intelSync(): Promise<{
  ok: boolean;
  added: number;
  total: number;
  bulletins?: SyncedBulletin[];
  reason?: string;
}> {
  const collected: SyncedBulletin[] = [];
  for (const { query, category } of SYNC_QUERIES) {
    const hits = await webSearch(query, 8);
    for (const h of hits) {
      if (!h.url || !h.name) continue;
      // skip aggregator noise that produces junk bulletins
      if (/\/maps|google\.|\.pdf$/i.test(h.url)) continue;
      collected.push({
        url: h.url.split("#")[0],
        title: String(h.name).slice(0, 240),
        summary: String(h.snippet ?? "").slice(0, 600),
        source: h.host_name ?? (() => { try { return new URL(h.url).hostname; } catch { return "internet"; } })(),
        category,
        severity: severityFromText(`${h.name} ${h.snippet ?? ""}`),
      });
    }
  }

  if (collected.length === 0) {
    return { ok: false, added: 0, total: 0, reason: "live search unavailable — no reports could be fetched right now" };
  }

  let added = 0;
  const addedList: SyncedBulletin[] = [];
  for (const b of collected) {
    try {
      const existing = await prisma.intelBulletin.findUnique({ where: { url: b.url } });
      if (!existing) {
        await prisma.intelBulletin.create({
          data: {
            url: b.url, title: b.title, summary: b.summary,
            source: b.source, category: b.category, severity: b.severity,
          },
        });
        added++;
        addedList.push(b);
      } else {
        await prisma.intelBulletin.update({
          where: { url: b.url },
          data: { title: b.title, summary: b.summary, severity: b.severity, syncedAt: new Date() },
        });
      }
    } catch {
      // create race — already inserted concurrently; ignore
    }
  }

  const total = await prisma.intelBulletin.count();
  return { ok: true, added, total, bulletins: addedList.slice(0, 12) };
}

// ─────────────────────── rate limiting ───────────────────────

const lastCall: { sync?: number; chat?: Map<string, number> } = { chat: new Map() };

/** Global sync throttle: at most one sync per 30 seconds. */
export function syncAllowed(): { allowed: boolean; waitSeconds: number } {
  const now = Date.now();
  if (lastCall.sync && now - lastCall.sync < 30_000) {
    return { allowed: false, waitSeconds: Math.ceil((30_000 - (now - lastCall.sync)) / 1000) };
  }
  lastCall.sync = now;
  return { allowed: true, waitSeconds: 0 };
}

/** Per-user chat throttle: at most one chat every 4 seconds. */
export function chatAllowed(userId: string): { allowed: boolean; waitSeconds: number } {
  const now = Date.now();
  const map = lastCall.chat!;
  const prev = map.get(userId);
  if (prev && now - prev < 4_000) {
    return { allowed: false, waitSeconds: Math.ceil((4_000 - (now - prev)) / 1000) };
  }
  map.set(userId, now);
  return { allowed: true, waitSeconds: 0 };
}
