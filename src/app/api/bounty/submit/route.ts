import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { awardXp } from "@/lib/xp";

type ScopeSpec = {
  inScope: { target: string; notes: string }[];
  outOfScope: { target: string; reason: string }[];
};

const XP_PER_TRIAGED_VALID = 150;

/**
 * Normalize an endpoint for matching: trim, drop the query string and
 * fragment, fold trailing digit-runs into {id}
 * (e.g. /api/v2/orders/1042 → /api/v2/orders/{id}).
 */
function normalizeEndpoint(raw: string): string {
  let e = raw.trim();
  const q = e.indexOf("?");
  if (q !== -1) e = e.slice(0, q);
  const f = e.indexOf("#");
  if (f !== -1) e = e.slice(0, f);
  e = e.replace(/\/+$/, "");
  e = e.replace(/\d+$/, "{id}");
  return e;
}

/** Lowercase + collapsed-whitespace comparison of bug classes. */
function normType(v: string): string {
  return v.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Generous bug-class matching: full, substring, or first-word comparison. */
function typeMatches(submitted: string, bugType: string): boolean {
  const a = normType(submitted);
  const b = normType(bugType);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const a1 = a.split(" ")[0];
  const b1 = b.split(" ")[0];
  if (a1 && b1 && (a1 === b1 || (a1.length >= 3 && b1.includes(a1)) || (b1.length >= 3 && a1.includes(b1)))) {
    return true;
  }
  return false;
}

/** Evidence quality: description must contain one hint phrase (comma/slash split). */
function evidencePresent(description: string, evidenceHint: string): boolean {
  const tokens = evidenceHint
    .split(/[,/]/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const d = description.toLowerCase();
  return tokens.some((t) => d.includes(t));
}

/** Find the scope-exclusion reason that covers a matched bug's endpoint. */
function scopeExclusion(endpoint: string, outOfScope: { target: string; reason: string }[]): string | null {
  let host = "";
  try {
    host = new URL(endpoint).hostname.toLowerCase();
  } catch {
    host = endpoint.toLowerCase();
  }
  for (const o of outOfScope) {
    const t = o.target.toLowerCase();
    if (t.startsWith("*.")) {
      if (host.endsWith(t.slice(1))) return o.reason;
    } else if (t.includes("/")) {
      // CIDR-style listing (e.g. 10.10.20.0/24): match the network prefix.
      const net = t.split("/")[0].split(".").slice(0, 3).join(".");
      if (/^\d+\.\d+\.\d+\.\d+$/.test(host) && host.startsWith(`${net}.`)) return o.reason;
    } else if (host === t || host.endsWith(`.${t}`)) {
      return o.reason;
    }
  }
  return null;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();

  const body = await req.json().catch(() => null);
  const programSlug = String(body?.programSlug ?? "").trim();
  const bugType = String(body?.bugType ?? "").trim();
  const endpoint = String(body?.endpoint ?? "").trim();
  const vector = String(body?.vector ?? "").trim();
  const description = String(body?.description ?? "").trim();

  if (!programSlug || !bugType || !endpoint || !vector || !description) {
    return NextResponse.json(
      { error: "Program, bug class, endpoint, vector and evidence are all required." },
      { status: 400 }
    );
  }

  const program = await prisma.bountyProgram.findUnique({ where: { slug: programSlug } });
  if (!program) return NextResponse.json({ error: "Unknown program." }, { status: 404 });

  // Dispositions, evidence hints and rewards stay server-side, always.
  const bugs = await prisma.bountyBug.findMany({ where: { programSlug } });
  const submittedEndpoint = normalizeEndpoint(endpoint);

  let status = "needs-revision";
  let reason = "could not reproduce against the target — check endpoint and bug class";
  let bugKey: string | null = null;
  let reward = 0;
  let xpAwarded = 0;

  const match = bugs.find(
    (b) => normalizeEndpoint(b.endpoint) === submittedEndpoint && typeMatches(bugType, b.bugType)
  );

  if (match) {
    if (match.disposition === "out-of-scope") {
      status = "out-of-scope";
      const scope = JSON.parse(program.scope) as ScopeSpec;
      reason =
        scopeExclusion(match.endpoint, scope.outOfScope) ??
        "the target is outside the program's scope — see policy";
      bugKey = match.key;
    } else if (match.disposition === "duplicate") {
      status = "duplicate";
      reason = "this issue is already tracked internally — reports of known issues are not eligible for rewards";
      bugKey = match.key;
    } else if (!evidencePresent(description, match.evidenceHint)) {
      status = "needs-revision";
      reason = "report lacks reproduction evidence — include the response signature you observed";
    } else {
      status = "triaged-valid";
      reason = "reproduced against the target with the expected response signature — accepted, reward issued";
      reward = match.reward;
      bugKey = match.key;
      // XP is idempotent per (user, program, bug) — resubmitting pays once.
      const { awarded } = await awardXp(
        user.id,
        `bounty:${programSlug}:${match.key}`,
        XP_PER_TRIAGED_VALID,
        `Bounty triaged valid: ${programSlug} ${match.key}`
      );
      xpAwarded = awarded ? XP_PER_TRIAGED_VALID : 0;
    }
  }

  const report = await prisma.bountyReport.create({
    data: {
      userId: user.id,
      programSlug,
      bugKey,
      submittedType: bugType,
      endpoint,
      vector,
      description,
      status,
      triageReason: reason,
      reward,
      xpAwarded,
      triagedAt: new Date(),
    },
  });

  return NextResponse.json({
    status,
    reason,
    reward,
    bugKey: bugKey ?? undefined,
    xpAwarded: xpAwarded > 0 ? xpAwarded : undefined,
    report: {
      id: report.id,
      programSlug: report.programSlug,
      bugType: report.submittedType,
      endpoint: report.endpoint,
      status: report.status,
      triageReason: report.triageReason,
      reward: report.reward,
      createdAt: report.createdAt.toISOString(),
    },
  });
}
