/* Content validator — run: npx tsx scripts/validate-content.ts [file.ts ...]
   Exit code 0 = all valid. Each rule prints ERROR or WARN lines. */
/* eslint-disable */
import * as fs from "fs";
import * as path from "path";

type Ctx = { file: string; errors: string[]; warns: string[] };
const err = (c: Ctx, msg: string) => c.errors.push(`${path.basename(c.file)}: ${msg}`);
const warn = (c: Ctx, msg: string) => c.warns.push(`${path.basename(c.file)}: ${msg}`);

function checkCourse(c: Ctx, course: any, i: number) {
  const p = `course[${i}]`;
  for (const f of ["slug", "code", "title", "level", "summary", "hours"] as const) {
    if (!course[f]) err(c, `${p} missing ${f}`);
  }
  if (!/^[A-Z]{3}-\d{3}$/.test(course.slug)) err(c, `${p} slug '${course.slug}' must match ABC-123`);
  const lessons = course.lessons ?? [];
  if (lessons.length !== 4) err(c, `${p} has ${lessons.length} lessons, expected exactly 4`);
  lessons.forEach((l: any, j: number) => {
    const q = `${p} lesson[${j}]`;
    if (l.id !== `${course.slug}-L${j + 1}`) err(c, `${q} id '${l.id}' must be ${course.slug}-L${j + 1}`);
    if (l.idx !== j + 1) err(c, `${q} idx must be ${j + 1}`);
    if (!l.title || !l.brief) err(c, `${q} missing title/brief`);
    const theory = l.theory ?? [];
    if (!Array.isArray(theory) || theory.length < 4) err(c, `${q} theory needs 4+ blocks, has ${theory.length}`);
    for (const b of theory) {
      if (!b?.type) err(c, `${q} theory block missing type`);
      const okTypes = ["p", "code", "list", "callout", "table"];
      if (!okTypes.includes(b.type)) err(c, `${q} bad theory type '${b.type}'`);
      if (b.type === "p" && (!b.text || b.text.length < 60)) err(c, `${q} paragraph too thin (<60 chars)`);
      if (b.type === "code" && !b.code) err(c, `${q} code block empty`);
      if (b.type === "list" && (!Array.isArray(b.items) || b.items.length < 3)) err(c, `${q} list needs 3+ items`);
      if (b.type === "table" && (!Array.isArray(b.rows) || b.rows.length < 2)) err(c, `${q} table needs 2+ rows`);
    }
    const t = l.task ?? {};
    for (const f of ["prompt", "format", "example"] as const)
      if (!t[f]) err(c, `${q} task missing ${f}`);
    const a = l.answer ?? {};
    if (!a.accepted || a.accepted.length < 1) err(c, `${q} answer.accepted empty`);
    if (!["flag", "input", "mcq"].includes(a.type)) err(c, `${q} bad answer type '${a.type}'`);
    if (!a.explain || a.explain.length < 40) err(c, `${q} answer.explain too thin`);
    const hints = l.hints ?? [];
    if (!Array.isArray(hints) || hints.length !== 3) err(c, `${q} needs exactly 3 hints`);
    const norm = (s: string) => s.trim().toLowerCase();
    for (const h of hints) {
      if (!h || h.length < 30) err(c, `${q} hint too thin (<30 chars)`);
      for (const acc of a.accepted) {
        if (norm(h).includes(norm(acc))) err(c, `${q} hint leaks the literal answer '${acc}'`);
      }
    }
    for (const g of l.guidewalk ?? []) {
      for (const acc of a.accepted) {
        if (norm(g).includes(norm(acc))) warn(c, `${q} guidewalk mentions answer '${acc}' — rephrase to avoid verbatim`);
      }
    }
    if (norm(t.prompt).includes(norm(a.accepted[0]))) err(c, `${q} task prompt leaks answer`);
    if (!l.xp || l.xp < 60 || l.xp > 200) err(c, `${q} xp out of range 60-200`);
    if (!l.minutes || l.minutes < 10 || l.minutes > 60) err(c, `${q} minutes out of range 10-60`);
  });
  const asmt = course.assessment ?? {};
  const qs = asmt.questions ?? [];
  const as = asmt.answers ?? [];
  if (qs.length !== 5) err(c, `${p} assessment needs exactly 5 questions, has ${qs.length}`);
  if (as.length !== 5) err(c, `${p} assessment needs exactly 5 answers, has ${as.length}`);
  qs.forEach((q: any, k: number) => {
    if (!q.q) err(c, `${p} Q${k + 1} missing text`);
    if (!Array.isArray(q.options) || q.options.length !== 4) err(c, `${p} Q${k + 1} needs exactly 4 options`);
  });
  as.forEach((a: any, k: number) => {
    if (typeof a.idx !== "number" || a.idx < 0 || a.idx > 3) err(c, `${p} A${k + 1} idx invalid`);
    if (!a.why || a.why.length < 20) err(c, `${p} A${k + 1} why too thin`);
    if (qs[k]?.multi && !Array.isArray(a.idxs)) warn(c, `${p} A${k + 1} multi question without idxs array`);
  });
}

function checkCtf(c: Ctx, chs: any[]) {
  const catCounts: Record<string, number> = {};
  chs.forEach((ch: any, i: number) => {
    const p = `ctf[${i}]`;
    if (!ch.slug || !ch.title) err(c, `${p} missing slug/title`);
    if (!ch.statement || ch.statement.length < 200) err(c, `${p} statement too thin (<200 chars)`);
    if (!ch.flag || !/^flag\{[a-z0-9_]+\}$/.test(ch.flag)) err(c, `${p} flag '${ch.flag}' must match flag{lowercase_words}`);
    if (!ch.writeup || ch.writeup.length < 200) err(c, `${p} writeup too thin (<200 chars)`);
    if (!ch.writeup.includes(ch.flag)) warn(c, `${p} writeup does not restate the flag`);
    if (!["50", "75", "100", "125", "150", "175", "200", "250", "300", "350", "400", "500"].includes(String(ch.points)))
      err(c, `${p} points '${ch.points}' not on the 25-grid`);
    if (!(ch.hints?.length >= 2)) err(c, `${p} needs 2+ hints`);
    catCounts[ch.category] = (catCounts[ch.category] ?? 0) + 1;
  });
  const slugs = chs.map((x: any) => x.slug);
  if (new Set(slugs).size !== slugs.length) err(c, "duplicate ctf slugs");
  return catCounts;
}

function checkMachines(c: Ctx, ms: any[]) {
  ms.forEach((m: any, i: number) => {
    const p = `machine[${i}]`;
    if (!m.slug || !m.name) err(c, `${p} missing slug/name`);
    const stages = m.stages ?? [];
    if (stages.length !== 3) err(c, `${p} needs exactly 3 stages, has ${stages.length}`);
    stages.forEach((s: any, k: number) => {
      if (s.stage !== k + 1) err(c, `${p} stage ${k + 1} has wrong stage number`);
      if (!s.name || !s.prompt || !s.flag) err(c, `${p} stage ${k + 1} missing fields`);
    });
    if (!m.writeup || m.writeup.length < 300) err(c, `${p} writeup too thin`);
  });
}

function checkBounty(c: Ctx, ps: any[]) {
  ps.forEach((p: any, i: number) => {
    const q = `program[${i}]`;
    if (!p.slug || !p.name || !p.vendor) err(c, `${q} missing slug/name/vendor`);
    const bugs = p.bugs ?? [];
    if (bugs.length < 6 || bugs.length > 9) err(c, `${q} needs 6-9 bugs, has ${bugs.length}`);
    const disps = bugs.map((b: any) => b.disposition);
    const valid = disps.filter((d: string) => d === "valid").length;
    const dup = disps.filter((d: string) => d === "duplicate").length;
    const oos = disps.filter((d: string) => d === "out-of-scope").length;
    if (valid < 3) err(c, `${q} needs 3+ valid bugs, has ${valid}`);
    if (dup < 1) err(c, `${q} needs 1+ duplicate trap`);
    if (oos < 1) err(c, `${q} needs 1+ out-of-scope trap`);
    bugs.forEach((b: any, k: number) => {
      if (!b.key || !b.title || !b.bugType || !b.endpoint || !b.severity || !b.vector || !b.description || !b.evidenceHint)
        err(c, `${q} bug[${k}] missing fields`);
    });
    const scope = p.scope ?? {};
    if (!Array.isArray(scope.inScope) || scope.inScope.length < 3) err(c, `${q} scope.inScope needs 3+ targets`);
    if (!Array.isArray(scope.outOfScope) || scope.outOfScope.length < 2) err(c, `${q} scope.outOfScope needs 2+ targets`);
    if (!Array.isArray(p.surface) || p.surface.length < 8) err(c, `${q} surface needs 8+ probe entries`);
    (p.surface ?? []).forEach((s: any, k: number) => {
      if (!s.path || !s.method || !s.response) err(c, `${q} surface[${k}] missing path/method/response`);
    });
  });
}

function checkGauntlet(c: Ctx, items: any[]) {
  if (items.length !== 100) err(c, `gauntlet needs exactly 100 items, has ${items.length}`);
  const ids = items.map((x: any) => x.id);
  if (new Set(ids).size !== ids.length) err(c, "duplicate gauntlet ids");
  const cats: Record<string, number> = {};
  items.forEach((it: any, i: number) => {
    if (!it.category || !it.title || !it.prompt || !it.answer?.accepted?.length)
      err(c, `gauntlet[${i}] missing fields`);
    if (it.answer?.type === "mcq" && !Array.isArray(it.answer.options))
      err(c, `gauntlet[${i}] mcq without options`);
    cats[it.category] = (cats[it.category] ?? 0) + 1;
  });
  const catList = Object.keys(cats);
  if (catList.length !== 10) err(c, `gauntlet needs 10 categories, has ${catList.length}`);
  for (const k of catList) if (cats[k] !== 10) err(c, `gauntlet category '${k}' has ${cats[k]} items, needs 10`);
}

function checkWorkbenches(c: Ctx, wbs: any[]) {
  wbs.forEach((w: any, i: number) => {
    const p = `workbench[${i}]`;
    if (!w.slug || !w.name || !w.tagline) err(c, `${p} missing slug/name/tagline`);
    const tasks = w.tasks ?? [];
    if (tasks.length < 3) err(c, `${p} needs 3+ tasks, has ${tasks.length}`);
    tasks.forEach((t: any, k: number) => {
      if (!t.id || !t.title || !t.brief || !t.setup || !t.check || !(t.hints?.length >= 2))
        err(c, `${p} task[${k}] missing fields`);
    });
    if (!/^[a-z]+(-[a-z]+)?$/.test(w.slug)) err(c, `${p} slug must be lowercase single word`);
  });
}

const EXAM_PRACTICAL = [5, 15, 25, 35, 45, 55, 65, 75, 85, 95];
const EXAM_SCENARIO = [9, 19, 29, 39, 49, 59, 69, 79, 89, 99, 22, 42, 62, 82];
const EXAM_MULTI = [7, 17, 27, 37, 47, 57, 67, 77, 87, 97, 3, 13];

function checkExam(c: Ctx, exam: any) {
  const p = `exam '${exam.slug ?? "?"}'`;
  for (const f of ["slug", "name", "cert", "level", "brief", "durationMin", "passPct", "xp"] as const)
    if (exam[f] === undefined) err(c, `${p} missing ${f}`);
  const qs = exam.questions ?? [];
  if (qs.length !== 100) err(c, `${p} has ${qs.length} questions, expected exactly 100`);
  let points = 0;
  qs.forEach((q: any, i: number) => {
    const qq = `${p} Q${q.idx ?? i + 1}`;
    if (q.idx !== i + 1) err(c, `${p} question ${i} idx=${q.idx}, expected ${i + 1}`);
    const expectedType = EXAM_PRACTICAL.includes(q.idx)
      ? "practical"
      : EXAM_SCENARIO.includes(q.idx)
      ? "scenario"
      : EXAM_MULTI.includes(q.idx)
      ? "multi"
      : "mcq";
    if (q.type !== expectedType) err(c, `${qq} type '${q.type}' violates the 100-question layout (expected ${expectedType})`);
    const expectedPts = q.type === "practical" ? 30 : q.type === "scenario" ? 20 : 10;
    if (q.points !== expectedPts) err(c, `${qq} points=${q.points}, expected ${expectedPts}`);
    points += q.points ?? 0;
    if (!q.domain || !q.prompt || !q.answer?.explain) err(c, `${qq} missing domain/prompt/explain`);
    if (q.type === "mcq" && (!Array.isArray(q.options) || q.options.length !== 4))
      err(c, `${qq} mcq needs exactly 4 options`);
    if (q.type === "multi" && (!Array.isArray(q.options) || q.options.length !== 5 || !Array.isArray(q.answer.idxs)))
      err(c, `${qq} multi needs 5 options + answer.idxs`);
    if (q.type === "scenario" && !q.scenario?.artifacts?.length)
      err(c, `${qq} scenario needs artifacts`);
    if (q.type === "practical") {
      const env = q.practical?.env;
      if (!env?.host || !env?.user || !env?.files || Object.keys(env.files).length < 3)
        err(c, `${qq} practical env incomplete (<3 files)`);
      const flag = q.answer?.accepted?.[0];
      if (!flag || !/^rtd\{[a-z0-9_]+\}$/.test(flag)) err(c, `${qq} practical flag '${flag}' must match rtd{snake_case}`);
      const envValues: string[] = [
        ...Object.values(env?.files ?? {}),
        ...Object.values(env?.commands ?? {}),
        ...(env?.systems ?? []).flatMap((s: any) => [...Object.values(s.files ?? {}), ...Object.values(s.commands ?? {})]),
      ];
      if (flag && !envValues.some((v) => v.includes(flag))) err(c, `${qq} FLAG NOT DISCOVERABLE in env values`);
      const publics = [q.prompt, q.practical?.brief, q.practical?.task, q.practical?.format, ...(q.options ?? [])].join("|");
      if (flag && publics.includes(flag)) err(c, `${qq} flag leaked in public fields`);
    } else if (q.practical) {
      err(c, `${qq} non-practical question carries a practical payload`);
    }
  });
  if (points !== 1340) err(c, `${p} total points ${points}, expected 1340`);
  const types: Record<string, number> = {};
  qs.forEach((q: any) => (types[q.type] = (types[q.type] ?? 0) + 1));
  if (types.practical !== 10 || types.scenario !== 14 || types.multi !== 12 || types.mcq !== 64)
    err(c, `${p} type mix ${JSON.stringify(types)}, expected {mcq:64,multi:12,scenario:14,practical:10}`);
}

async function load(file: string) {
  const mod = await import(path.resolve(file));
  return mod;
}

async function main() {
  const base = path.resolve(__dirname, "../prisma/content");
  const files = process.argv.slice(2).map((f) => (f.includes("/") ? f : path.join(base, f)));

  let totalErrors = 0;
  for (const file of files) {
    const c: Ctx = { file, errors: [], warns: [] };
    if (!fs.existsSync(file)) {
      console.error(`MISSING FILE: ${file}`);
      process.exit(2);
    }
    let mod: any;
    try {
      mod = await load(file);
    } catch (e) {
      console.error(`FAILED TO IMPORT ${file}: ${(e as Error).message}`);
      process.exit(2);
    }
    const exports = Object.keys(mod);
    for (const name of exports) {
      const v = mod[name];
      if (name.match(/COURSES|FND|REST/) || (Array.isArray(v) && v[0]?.slug && v[0]?.lessons)) {
        (Array.isArray(v) ? v : [v]).forEach((course: any, i: number) => checkCourse(c, course, i));
      } else if (Array.isArray(v) && v[0]?.category && v[0]?.flag) {
        const cats = checkCtf(c, v);
        console.log(`  ${name}: ${v.length} challenges, categories=${JSON.stringify(cats)}`);
      } else if (Array.isArray(v) && v[0]?.stages && v[0]?.os) {
        checkMachines(c, v);
      } else if (Array.isArray(v) && v[0]?.bugs && v[0]?.vendor) {
        checkBounty(c, v);
      } else if (Array.isArray(v) && v[0]?.category && v[0]?.points && v[0]?.prompt) {
        checkGauntlet(c, v);
      } else if (Array.isArray(v) && v[0]?.tasks && v[0]?.slug && v[0]?.icon) {
        checkWorkbenches(c, v);
      } else if (v && !Array.isArray(v) && v.slug && Array.isArray(v.questions) && v.questions[0]?.idx !== undefined && v.questions[0]?.answer?.explain) {
        checkExam(c, v);
        console.log(`  ${name}: exam '${v.slug}' — ${v.questions.length} questions`);
      }
    }
    for (const w of c.warns) console.log(`WARN  ${w}`);
    for (const e of c.errors) console.error(`ERROR ${e}`);
    if (c.errors.length) {
      console.error(`${path.basename(file)}: ${c.errors.length} errors`);
      totalErrors += c.errors.length;
    } else {
      console.log(`OK    ${path.basename(file)} (exports: ${exports.join(", ")})`);
    }
  }
  if (totalErrors) process.exit(1);
}

main();
