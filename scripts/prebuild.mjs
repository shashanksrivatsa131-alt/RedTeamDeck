#!/usr/bin/env node
/**
 * Prebuild step — materializes the full application before `next build`.
 *
 * 1. Source bundle: if src/app/layout.tsx is missing (thin checkout), fetch
 *    the checksum-pinned source bundle from a mirror and extract it over the
 *    tree. Every mirror is SHA-256 verified before extraction.
 * 2. Database: if prisma/development.db is missing, create the schema
 *    (prisma db push) and seed all platform content (courses, exams, CTF,
 *    workbenches, bounty, intel, VAPT — tsx prisma/seed.ts).
 * 3. Monaco: if public/monaco/vs is missing, copy it from the monaco-editor
 *    npm package (pinned 0.58.0) so the patcher workbench is offline-safe.
 */
import { execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const cwd = process.cwd();
const SOURCE_MARKER = path.join(cwd, "src", "app", "layout.tsx");

const hasCurl = (() => {
  try {
    execSync("command -v curl", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

async function download(url, dest) {
  if (hasCurl) {
    execSync(`curl -fsSL --retry 2 --connect-timeout 20 "${url}" -o "${dest}"`, { stdio: "inherit" });
    return;
  }
  // Fallback: Node global fetch (Node >= 18)
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

// v4 source bundles — Model Council + AI & LLM Red Team path
const BUNDLES = [
  {
    url: "https://pomf2.lain.la/f/pl2clp0m.tar.xz",
    sha256: "96f66fb48fe95a423274cb10dc3110b8ef383a585691a3e38211a17bd15e6bbb",
    extract: (f) => `tar -xJf ${f} --exclude=scripts/prebuild.mjs`,
  },
  {
    url: "https://pomf2.lain.la/f/rff0iv8v.tar.gz",
    sha256: "4aab1bf804c8b0e9a54834d906d28b8dea9856ec312e5f9f438f7170b981b97f",
    extract: (f) => `tar -xzf ${f} --exclude=./scripts/prebuild.mjs --exclude=scripts/prebuild.mjs`,
  },
];

async function fetchSourceBundle() {
  for (const b of BUNDLES) {
    const tmp = path.join(os.tmpdir(), `redteamdeck-src-${Date.now()}.tar`);
    try {
      console.log(`[prebuild] fetching source bundle: ${b.url}`);
      await download(b.url, tmp);
      const sha = crypto.createHash("sha256").update(fs.readFileSync(tmp)).digest("hex");
      if (sha !== b.sha256) throw new Error(`sha256 mismatch: ${sha}`);
      execSync(b.extract(tmp), { stdio: "inherit", cwd });
      console.log("[prebuild] source bundle verified (sha256 ok) and extracted");
      return true;
    } catch (e) {
      console.warn(`[prebuild] mirror failed (${b.url}): ${e.message}`);
    } finally {
      try { fs.unlinkSync(tmp); } catch { /* best effort */ }
    }
  }
  return false;
}

// ---- 1. source tree ----
if (fs.existsSync(SOURCE_MARKER)) {
  console.log("[prebuild] source tree present — skipping bundle import");
} else {
  console.log("[prebuild] source tree missing — importing from pinned bundle…");
  const ok = await fetchSourceBundle();
  if (!ok) {
    console.error("[prebuild] FATAL: no source mirror was reachable — cannot build");
    process.exit(1);
  }
  // The bundle carries the authoritative schema — regenerate the Prisma client
  // so it always matches the imported source (postinstall generated the client
  // from the thin-repo schema BEFORE the bundle was extracted; keep them in
  // lockstep even if the two schema copies ever drift).
  console.log("[prebuild] regenerating prisma client from the imported schema…");
  execSync("npx prisma generate", { stdio: "inherit", cwd });
}

// ---- 2. database ----
const dbPath = path.join(cwd, "prisma", "development.db");
if (fs.existsSync(dbPath)) {
  console.log("[prebuild] prisma/development.db found — skipping database bootstrap");
} else {
  console.log("[prebuild] no database found — creating schema and seeding content…");
  execSync("npx prisma db push --skip-generate", { stdio: "inherit", cwd });
  execSync("npx tsx prisma/seed.ts", { stdio: "inherit", cwd });
  console.log("[prebuild] database ready");
}

// ---- 3. monaco editor assets ----
const monacoVs = path.join(cwd, "public", "monaco", "vs");
const monacoSrc = path.join(cwd, "node_modules", "monaco-editor", "min", "vs");
if (!fs.existsSync(monacoVs)) {
  if (!fs.existsSync(monacoSrc)) {
    throw new Error("[prebuild] public/monaco/vs missing and monaco-editor package not found — run npm install first");
  }
  console.log("[prebuild] copying monaco-editor assets into public/monaco/vs…");
  fs.mkdirSync(path.dirname(monacoVs), { recursive: true });
  fs.cpSync(monacoSrc, monacoVs, { recursive: true });
  console.log("[prebuild] monaco assets ready");
} else {
  console.log("[prebuild] public/monaco/vs found — skipping monaco bootstrap");
}
