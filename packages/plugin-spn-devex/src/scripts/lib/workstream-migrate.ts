// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Two shapes: one reason with its changes, and the arcs before it
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// `workstream migrate` (patch P42, the final map's F4.22 "migration of every workstream", in the 042 workstream's `notes/N031/work/final-map-042.md`): an arc-shaped workstream folder becomes records of the `saasplane-workstreams` dataset.
// `planMigration` reads and touches nothing; `applyMigration` writes what the plan holds. Ids are pure functions of the source and the workstream record is written last, so a rerun after a COMPLETE run changes nothing; a run that stopped part-way is rerun by hand: its fact lines would be appended again.

import { existsSync, mkdirSync, readFileSync, readdirSync, copyFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { writeWhole } from "./workstream.ts";
import { appendLog, folderOf, save, type RecordType } from "./workstream-records.ts";
import { SEEDED_STEPS } from "../commands/workstream/change.ts";

/** The words each arc-shape state maps to in the records. */
const CHANGE_STATUS: Record<string, string> = { PROPOSED: "ASKED", READY: "ASKED", DECIDED: "PLANNED", RUNNING: "RUNNING", LANDED: "LANDED", DONE: "LANDED" };
const QUESTION_STATUS: Record<string, string> = { OPEN: "PROPOSED", ANSWERED: "DECIDED", WITHDRAWN: "DROPPED" };
const SUGGESTION_STATUS: Record<string, string> = { RAISED: "PROPOSED", SHAPED: "PROPOSED", DECIDED: "DECIDED", PARKED: "PARKED", DROPPED: "DROPPED" };
const OPERATION: Record<string, string> = { create: "ADD", add: "ADD", modify: "MODIFY", edit: "MODIFY", remove: "REMOVE", drop: "REMOVE", delete: "REMOVE", move: "MOVE", rename: "MOVE", generate: "GENERATE" };
/** A row in one of these states is work to do; any other is a deferred or carried row and becomes a parked decision. */
const ORDER_ROW = new Set(["READY", "RUNNING", "DONE", "LANDED"]);

export type Move = { kind: string; id: string; from: string; note?: string };
type Rec = { type: RecordType | "workstream" | "value" | "value-kpi"; id: string; record: Record<string, unknown>; text?: { name: string; content: string }[] };
export type Plan = {
  /** What the plan finds: already migrated (a DOMAINS record stands), a workstream to migrate, or a folder with no `arcs/` (nothing to move; a name that is no folder is refused before the plan). */
  state: "already" | "migrate" | "none";
  workstream: string;
  moves: Move[];
  /** What no rule moves, each with where it stays. */
  unmoved: string[];
  records: Rec[];
  facts: Record<string, unknown>[];
  asset: { from: string; path: string } | null;
};

const jsonOf = (file: string): any => { try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; } };
const linesOf = (file: string): any[] => {
  try { return readFileSync(file, "utf8").split("\n").filter((one) => one.trim()).flatMap((one) => { try { return [JSON.parse(one)]; } catch { return []; } }); } catch { return []; }
};
const cap = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
const day = (stamp: unknown, fallback: string): string => (typeof stamp === "string" && /^\d{4}-\d{2}-\d{2}/.test(stamp) ? stamp.slice(0, 10) : fallback);

/** The dataset id of a workstream folder: `042-restructure` is `42-restructure`. Null where the name is not `<number>-<subject>`. */
export function idOfFolder(name: string): string | null {
  const made = /^(\d+)-(.+)$/.exec(name);
  return made ? `${Number(made[1])}-${made[2]}` : null;
}

/** The text of an approach page's cards and options, flattened to words. */
const words = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(words).filter(Boolean).join("\n");
  if (value && typeof value === "object") return Object.values(value).map(words).filter(Boolean).join("\n");
  return "";
};

/** A fact line as the dataset keeps it: the source line without its arc-local `f<n>` id, for the workstream. */
const factLine = (fact: Record<string, unknown>, ws: string): Record<string, unknown> => { const { id: _arcId, ...rest } = fact; return { ...rest, workstreamId: ws, partId: null, v: 1 }; };

/** `repo:path` of a change sheet entry's `file`, split at the first colon; a file naming no repo has none. */
function splitFile(file: unknown): { repo: string | null; path: string } {
  const text = String(file ?? "");
  const made = /^(spn-[a-z0-9-]+):(.+)$/.exec(text);
  return made ? { repo: made[1], path: made[2] } : { repo: null, path: text };
}

/**
 * Reads the folder and returns the plan. `records` is the dataset's records folder: a workstream record already there makes the plan `already` and its moves none.
 * `owner` is who the workstream becomes the record of; `today` stamps what the source gives no day for.
 */
export function planMigration(folder: string, records: string, owner: string, today: string): Plan {
  const name = basename(folder);
  const ws = idOfFolder(name) ?? name;
  const plan: Plan = { state: "migrate", workstream: ws, moves: [], unmoved: [], records: [], facts: [], asset: null };
  if (existsSync(join(records, folderOf("workstream"), `${ws}.json`))) return { ...plan, state: "already" };
  if (!existsSync(join(folder, "arcs"))) return { ...plan, state: "none" };

  const stateOfFolder = ((): string => { const parent = basename(dirname(folder)); return parent === "closed" ? "CLOSED" : parent === "backlog" ? "BACKLOG" : "OPEN"; })();
  const arcNames = readdirSync(join(folder, "arcs")).filter((one) => existsSync(join(folder, "arcs", one, "state.json"))).sort();
  const arcs = arcNames.map((one) => ({ name: one, state: jsonOf(join(folder, "arcs", one, "state.json")), sheet: jsonOf(join(folder, "arcs", one, "sheet.json")), go: jsonOf(join(folder, "arcs", one, "go.json")) }));
  const builds = arcs.filter((one) => one.state && /^N\d+$/.test(one.name));
  const value = jsonOf(join(folder, "value.json"));
  const questions = linesOf(join(folder, "questions.jsonl"));
  const suggestions = linesOf(join(folder, "suggestions.jsonl"));
  const add = (rec: Rec, from: string, note?: string): void => { plan.records.push(rec); plan.moves.push({ kind: rec.type, id: rec.id, from, note }); };

  // ---- decisions: every card
  const decision = (id: string, over: Record<string, unknown>): Record<string, unknown> => ({
    id, isActive: true, workstreamId: ws, kind: "DIRECTION", words: "", said: today, decided: null, decider: owner, status: "PROPOSED", at: null, by: null, landedIn: null,
    partIds: [], supersedes: null, neededFor: null, raisedBy: owner, number: null, ...over,
  });
  const decisionsOfArc = new Map<string, string[]>();
  for (const one of questions) {
    const n = Number(/^q(\d+)$/.exec(one.id ?? "")?.[1]);
    if (!Number.isFinite(n)) { plan.unmoved.push(`question \`${one.id}\` has no number; it stays in questions.jsonl`); continue; }
    const status = QUESTION_STATUS[one.status] ?? "PROPOSED";
    const id = `${ws}-q${n}`;
    const answer = words(one.answer);
    const detail = words([one.card?.why, one.card?.what, one.card?.options]);
    add({ type: "decision", id, record: decision(id, { kind: "QUESTION", number: n, words: [one.title, detail].filter(Boolean).join("\n\n"), said: day(one.raised, today), status,
      decided: status === "DECIDED" ? answer || null : null, at: status === "PROPOSED" ? null : day(one.answered ?? one.raised, today), by: status === "PROPOSED" ? null : owner }) },
      `questions.jsonl ${one.id}`, `${one.status} → ${status}`);
    if (one.arc !== null && one.arc !== undefined && status === "DECIDED") { const key = `N${String(one.arc).padStart(3, "0")}`; decisionsOfArc.set(key, [...(decisionsOfArc.get(key) ?? []), id]); }
  }
  for (const one of suggestions) {
    const n = Number(/^s(\d+)$/.exec(one.id ?? "")?.[1]);
    if (!Number.isFinite(n)) { plan.unmoved.push(`suggestion \`${one.id}\` has no number; it stays in suggestions.jsonl`); continue; }
    const status = SUGGESTION_STATUS[one.status] ?? "PROPOSED";
    const id = `${ws}-s${n}`;
    add({ type: "decision", id, record: decision(id, { kind: "SUGGESTION", words: [one.title, words(one.words)].filter(Boolean).join("\n\n"), status, decided: status === "DECIDED" ? words(one.settled) || null : null,
      at: status === "PROPOSED" ? null : today, by: status === "PROPOSED" ? null : owner }) }, `suggestions.jsonl ${one.id}`, `${one.status} → ${status}`);
  }

  // ---- changes and orders: a build arc is a change, each row an order, each sheet entry a patch entry
  let orders = 0, patches = 0, parked = 0, releases = 0;
  const entryOf = (arc: (typeof arcs)[number], id: string): Record<string, unknown> | null => {
    const found = Array.isArray(arc.sheet?.entries) ? arc.sheet.entries.find((e: any) => e.id === id) : null;
    if (!found) return null;
    const { repo, path } = splitFile(found.file);
    const operation = OPERATION[String(found.op).toLowerCase()];
    if (!operation) return null;
    return { kind: "PLANNED", formReason: `migrated from the change sheet's ${found.id}`, repo, path, operation, reason: String(found.what ?? found.trace ?? "migrated") };
  };
  for (const arc of builds) {
    const number = Number(arc.name.slice(1)), changeId = `${ws}-C${number}`;
    const rows: any[] = Array.isArray(arc.state.rows) ? arc.state.rows : [];
    const rowOrders: string[] = [];
    let index = 0;
    for (const row of rows) {
      if (!ORDER_ROW.has(String(row.status))) {
        const id = `${ws}-${arc.name}-park${row.id}`;
        add({ type: "decision", id, record: decision(id, { words: `${row.title} (a ${row.status} row of ${arc.name}, carried at the migration)`, status: "PARKED", at: today, by: owner }) },
          `${arc.name} row ${row.id}`, `${row.status} row → PARKED decision`);
        parked += 1;
        continue;
      }
      index += 1;
      const id = `${ws}-C${number}-O${row.id}`;
      const patch = (Array.isArray(row.entries) ? row.entries : []).flatMap((e: string) => { const one = entryOf(arc, e); return one ? [one] : []; });
      const dropped = (Array.isArray(row.entries) ? row.entries.length : 0) - patch.length;
      if (dropped > 0) plan.unmoved.push(`${arc.name} row ${row.id}: ${dropped} sheet entr${dropped === 1 ? "y" : "ies"} with no known operation or no entry stay in the sheet`);
      patches += patch.length;
      const steps = [{ text: `${row.work ?? "WORK"}: ${row.title}`, kind: "WRITE", status: "TODO", by: null, at: null, proof: null }, ...SEEDED_STEPS.slice(1)];
      const ledger = Object.entries(row.commits ?? {}).flatMap(([repo, shas]) => (Array.isArray(shas) ? shas : []).map((commit) => ({ repo, commit: String(commit) })));
      add({ type: "order" as never, id, record: { id, isActive: true, changeId, order: index, title: row.title, repo: row.repo ?? "", runner: null, claimedUntil: null, status: "PLANNED",
        dependsOn: [], steps, ledger, brief: null, report: null, summary: `${row.work ?? ""} row ${row.id} of ${arc.name}`.trim(), patch: patch.length ? patch : null } }, `${arc.name} row ${row.id}`,
        `${patch.length} patch entr${patch.length === 1 ? "y" : "ies"}, ${ledger.length} ledger commit${ledger.length === 1 ? "" : "s"}`);
      rowOrders.push(id);
      orders += 1;
    }
    const releaseId = arc.go ? `${ws}-REL${number}` : null;
    add({ type: "change", id: changeId, record: { id: changeId, isActive: true, workstreamId: ws, words: String(arc.state.goal ?? arc.state.title ?? arc.name), decisionIds: decisionsOfArc.get(arc.name) ?? [],
      partIds: [], kpis: Array.isArray(value?.arcs?.[arc.name]?.kpis) ? value.arcs[arc.name].kpis : [], status: CHANGE_STATUS[String(arc.state.status)] ?? "ASKED", releaseId, foundIn: null, isFix: false,
      summary: String(arc.state.title ?? "") } }, `arcs/${arc.name}/state.json`, `${rowOrders.length} order${rowOrders.length === 1 ? "" : "s"}`);
    if (releaseId) {
      add({ type: "release", id: releaseId, record: { id: releaseId, isActive: true, workstreamId: ws, number, changeIds: [changeId], versions: (Array.isArray(arc.state.repos) ? arc.state.repos : []).map((repo: string) => ({ repo, version: "next" })),
        pullRequests: [], status: "PLANNED", approvedBy: null, approvedAt: null, shippedAt: null, note: null, summary: `Release ${number}: the go of ${arc.name}, carried at the migration.` } }, `arcs/${arc.name}/go.json`, "PLANNED; the go file's versions and dates are not read");
      releases += 1;
    }
    for (const fact of linesOf(join(folder, "arcs", arc.name, "facts.jsonl"))) plan.facts.push(factLine(fact, ws));
  }
  // the ideate and follow-ups arcs are gone: their rows are decisions, their facts are facts
  for (const arc of arcs.filter((one) => !/^N\d+$/.test(one.name))) {
    for (const row of Array.isArray(arc.state?.rows) ? arc.state.rows : []) {
      const id = `${ws}-${arc.name}-park${row.id}`;
      add({ type: "decision", id, record: decision(id, { words: `${row.title} (a row of the ${arc.name} arc, carried at the migration)`, status: "PARKED", at: today, by: owner }) }, `${arc.name} row ${row.id}`, "arc row → PARKED decision");
      parked += 1;
    }
    for (const fact of linesOf(join(folder, "arcs", arc.name, "facts.jsonl"))) plan.facts.push(factLine(fact, ws));
  }
  if (plan.facts.length) plan.moves.push({ kind: "fact", id: `${ws}.jsonl`, from: "arcs/*/facts.jsonl", note: `${plan.facts.length} fact line${plan.facts.length === 1 ? "" : "s"}` });

  // ---- value
  if (value) {
    add({ type: "value", id: ws, record: { id: ws, isActive: true, workstreamId: ws, why: String(value.why ?? ""), noKpi: "migrated from value.json, which names no KPI of the catalogue", products: (Array.isArray(value.products) ? value.products : []).map(cap) } }, "value.json");
    if (value.bets?.length) plan.unmoved.push("value.json `bets`: the record keeps no bet (the 042 final map's F7.20 retires bets); the file stays");
  } else plan.unmoved.push("no value.json: the workstream has no value record; `workstream value set` writes it");

  // ---- the Overview, from the data alone, and the approach page kept beside it
  const goal = String(arcs.find((one) => one.name === "ideate")?.state?.goal || builds[0]?.state?.goal || name);
  const waiting = builds.flatMap((one) => (one.state.rows ?? []).filter((r: any) => !ORDER_ROW.has(String(r.status))).map((r: any) => `${one.name} row ${r.id}: ${r.title}`));
  const overview = [
    "## Why", "", goal, "",
    "## What", "", ...builds.map((one) => `- ${one.name}: ${one.state.title ?? ""}. ${one.state.goal ?? ""}`.trim()), "",
    "## How it lands", "", `${builds.length} change${builds.length === 1 ? "" : "s"} carry ${orders} order${orders === 1 ? "" : "s"}${releases ? `, in ${releases} release${releases === 1 ? "" : "s"} of the go files` : ""}. The approach page, kept as an asset, holds the argument.`, "",
    "## Done when", "", `Every change is LANDED and its orders are landed: ${builds.filter((one) => CHANGE_STATUS[String(one.state.status)] === "LANDED").length} of ${builds.length} changes are landed at the migration.`, "",
    "## What we decided and why", "", `${questions.length} questions and ${suggestions.length} suggestions became decisions; the approach page and each decision hold the reasons.`, "",
    "## Risks", "", waiting.length ? waiting.map((one) => `- ${one}`).join("\n") : "No row waits at the migration.", "",
  ].join("\n");
  const opened = linesOf(join(folder, "arcs", builds[0]?.name ?? "", "log.jsonl")).find((line) => line.kind === "opened")?.at;
  add({ type: "workstream", id: ws, record: { id: ws, isActive: true, number: Number(/^(\d+)/.exec(ws)?.[1]), subject: ws.replace(/^\d+-/, ""), name: cap(ws.replace(/^\d+-/, "").replaceAll("-", " ")), goal, doneWhen: null, owner,
    status: stateOfFolder, openedAt: day(opened, today), closedAt: null, claims: [], subtitle: null, lead: null, readers: [], keywords: [], approach: null, shape: "DOMAINS", domains: [], overview: "file:overview.md",
    summary: null, products: (Array.isArray(value?.products) ? value.products : []).map(cap), updatedAt: today }, text: [{ name: "overview.md", content: overview }] }, "approach.html, arcs/", "Overview written from the data; the page kept as an asset");
  plan.records.sort((a, b) => (a.type === "workstream" ? 1 : 0) - (b.type === "workstream" ? 1 : 0));
  if (existsSync(join(folder, "approach.html"))) { plan.asset = { from: join(folder, "approach.html"), path: `assets/${ws}/approach.html` }; plan.moves.push({ kind: "asset", id: `${ws}-approach`, from: "approach.html", note: plan.asset.path }); }

  // ---- what no rule moves
  plan.unmoved.push("pages and parts: the arcs' domain sections live in `approach.html` and each `notes/<arc>/preview.html`, as prose with no domain field; they are not read into pages and parts, and stay as the page asset and in `notes/`");
  plan.unmoved.push("`log.jsonl` of each arc (opened, note, question, answered, decided, sheet, added and changed lines): events, not records; they stay in `arcs/`");
  plan.unmoved.push("`notes/` (previews, samples, plans, orders, scripts, work): kept in place, not re-pointed; sample records are not written");
  plan.unmoved.push("Overview: written from counts and arc goals, so `Why` is the goal text and `Done when` is a count; the owner rewrites it with `overview write`; the record's `doneWhen`, `subtitle`, `lead`, `readers`, `keywords`, `summary` and `domains` are empty");
  plan.unmoved.push("orders carry no hours or KPIs (the arcs hold none), and a row's `work` is one WRITE step: the row's real steps are not in the data");
  plan.unmoved.push(`${orders} order${orders === 1 ? "" : "s"} stand PLANNED whatever their commits say (a ledger commit is carried, no REVIEW or LAND is claimed); ${parked} row${parked === 1 ? "" : "s"} became parked decisions`);
  plan.unmoved.push(`${patches} patch entries carry no \`formReason\` beyond "migrated from the change sheet"; the sheet's decidedBy, facts, then and rules fields stay in \`sheet.json\``);
  return plan;
}

/** Writes the plan: the records, their texts, the facts, the asset and its registration; the workstream's own record last. */
export function applyMigration(plan: Plan, records: string, login: string): void {
  if (plan.state !== "migrate") return;
  const datasetDir = dirname(records);
  for (const rec of plan.records) {
    if (rec.type === "order") { writeWhole(join(records, "workstreams-order", `${rec.id}.json`), `${JSON.stringify(rec.record, null, 2)}\n`); continue; }
    const folder = rec.type === "workstream" || rec.type === "value" || rec.type === "value-kpi" ? null : rec.type;
    if (folder) save(records, folder, rec.record as { id: string }, login, "migrate", { workstream: plan.workstream });
    else { writeWhole(join(records, `workstreams-${rec.type}`, `${rec.id}.json`), `${JSON.stringify(rec.record, null, 2)}\n`); }
    for (const text of rec.text ?? []) writeWhole(join(records, `workstreams-${rec.type}`, rec.id, text.name), text.content);
  }
  if (plan.facts.length) {
    // `appendLog` numbers each id from the day's count, so a fact line is written once, in source order.
    for (const line of plan.facts) appendLog(records, "fact", plan.workstream, login, String(line.readAt ?? "").slice(0, 10) || new Date().toISOString().slice(0, 10), { ...line });
  }
  if (plan.asset) {
    const to = join(datasetDir, plan.asset.path);
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(plan.asset.from, to);
    const registry = join(datasetDir, "assets.json");
    const held: any[] = existsSync(registry) ? jsonOf(registry) ?? [] : [];
    const id = `${plan.workstream}-approach`;
    if (!held.some((one) => one.id === id)) writeWhole(registry, `${JSON.stringify([...held, { id, path: plan.asset.path, source: "the arc-shaped workstream's approach page, kept at the migration", licence: null, caption: `The approach page of ${plan.workstream}, as it stood before \`workstream migrate\``, isActive: true }], null, 2)}\n`);
  }
  const log = join(records, "workstreams-workstream", plan.workstream, "events.jsonl");
  mkdirSync(dirname(log), { recursive: true });
  writeWhole(log, `${[JSON.stringify({ at: new Date().toISOString(), by: login, what: "migrate", moved: plan.moves.length, unmoved: plan.unmoved.length })].join("\n")}\n`);
}
