// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The commands · § The close gate
//           RULE.DEVEX.WORKSPACE.489, a workstream closes only once every suggestion is decided, parked or dropped
//           RULE.DEVEX.WORKSPACE.485, a go's first plan and each release part wait for a panel's verdict on record
//           RULE.DEVEX.WORKSPACE.206, a close is a milestone, and the agent writes its message before it asks, or right after it closes on a standing grant
//           RULE.DEVEX.FUNCTION.134 and 136 (Deliver § Local releases), no close with a working tree pinned into its builds, and the close sweeps them
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream close <workstream>
//
// Runs the retrospective, then the close gate, stamps the approach page DONE and moves the folder into `closed/`. A go that `go check` finds
// anything in refuses the close before the gate runs, and a refused close leaves the page and the folder as they were.
// A working tree still pointing into a local build of the workstream refuses it too. Once closed, its builds are listed
// and swept by `spnutils` (`lib/local-builds.ts`), then its worktrees that are clean and merged and its folders under
// the machine's cache (`lib/close-sweep.ts`). A refused close sweeps nothing, and the command has no dry run.

import { staleShipFaults } from "../../lib/record-close.ts";
import { decisionRecord } from "./decision.ts";
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { workstreamsDir } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { gateClose } from "../../checks/split-plan.ts";
import { logFiles, telemetryFolder } from "../../../../../plugin-support-lib/src/lib/debug-store.ts";
import { rowArcAddress, rowInWorkstream, stageOf } from "../../../../../plugin-support-lib/src/lib/telemetry-values.ts";
import { isTestCommand } from "../../checks/test-run.ts";
import { closeValueRefusals } from "../../checks/workstream-state.ts";
import { goFileOf, readGo } from "../../lib/go-plan.ts";
import { USAGE_LOG } from "../../lib/usage.ts";
import { approachOf, arcIdsOf, logFileOf, readJson, readJsonl, suggestionName, suggestionOpen, suggestionsFileOf, suggestionsOf, unlandedItems, workspaceOf, writeJsonl, writeWhole } from "../../lib/workstream.ts";
import { OUTCOMES, cardName, suggestionFaults, type Suggestion } from "../../lib/workstream-schema.ts";
import { readSplit, type SplitRow } from "../debug/cost.ts";
import { checkGo, renameGo } from "./go.ts";
import { workstreamNamed } from "./_shared.ts";
import { closeFaults } from "../../lib/record-lifecycle.ts";
import { kpiCatalogue } from "../../lib/kpis.ts";
import { landClosed } from "../../lib/record-branch.ts";
import { afterSharing } from "../../lib/record-share.ts";
import { all, ownerFault, save as saveRecord, today, workstreamOf, recordsHere, writer } from "../../lib/workstream-records.ts";
import { setOf } from "../../lib/worktree-owner.ts";
import { sweepCache, sweepLines, sweepWorktrees } from "../../lib/close-sweep.ts";
import { pinRefusal, sweepWorkstreamBuilds, workstreamBuilds, type StoreBuild } from "../../lib/local-builds.ts";

export const describe = "close a workstream: run the close gate, stamp the approach page DONE, and move the folder into closed/";
export const usage = "<workstream>";

const refuse = (why: string): number => { console.log(`Refused: ${why}. Nothing was changed.`); return 1; };

/** The start of the title of every suggestion the close's retrospective raises. */
const RETRO_PREFIX = "Retrospective · ";

/** What a closed page carries as its closing block: what was delivered, what was learned and the thanks. */
const CLOSING_PARTS: Array<[RegExp, string]> = [
  [/What we delivered/i, "\"What we delivered\""], [/What we learned/i, "\"What we learned\""], [/Thank you/i, "\"Thank you\""],
];

/** The closing block's pieces an approach page lacks, named; none where it carries all. */
export function missingClosingBlock(page: string): string[] {
  return CLOSING_PARTS.filter(([pattern]) => !pattern.test(page)).map(([, name]) => name);
}

/** The refusal of a page without its closing block: the shape closed pages carry, the rule, and that nothing was changed. */
const closingRefusal = (missing: string[]): string =>
  `the approach page has no closing block (missing ${missing.join(", ")}). Write it under the masthead, in the shape closed pages carry: ` +
  "a `<div class=\"sds-note\">` holding a 🚀 lead line, `<p>&nbsp;</p>`, `<p><strong>📦 What we delivered</strong></p>` and a list, " +
  "`<p>&nbsp;</p>`, `<p><strong>🧠 What we learned</strong></p>` and a list, `<p>&nbsp;</p>`, then `<p><strong>Thank you 👍</strong></p>` and a line " +
  "(RULE.DEVEX.WORKSPACE.206)";

/** The page with its masthead status and its header block reading DONE. */
function stamped(text: string): string {
  return text
    .replace(/(<span class="sds-label">Status:<\/span> )<span class="sds-badge sds-status sds-[a-z]+">[^<]*<\/span>/, '$1<span class="sds-badge sds-status sds-done">&#x2705; DONE</span>')
    .replace(/("status":\s*)"[A-Z]+"/, '$1"DONE"');
}

// ---------------------------------------------------------------------------- the retrospective

type Tally = { n: number; bad: number };
type Retro = {
  v: 1; workstream: string; at: string;
  stages: Record<string, { turns: number; ms: number }>; works: Record<string, { turns: number; ms: number }>;
  outcomes: Record<string, number>;
  checks: Record<string, { runs: number; denies: number; retried: number }>;
  parts: Record<string, { repo: string | null; work: string | null; starts: number; needsYou: number; modelMs: number; plannedMs: number | null }>;
  commands: Record<string, { runs: number; failed: number; retried: number; refused: number }>;
  shape: Record<string, number>;
  ungated: string[];
  /** The workstream's calls and minutes by what they were, read from the telemetry, and the minutes of managing over the minutes of change (null with no change). */
  split: Record<(typeof SPLIT_KINDS)[number], { calls: number; minutes: number }>;
  managingToChange: number | null;
};

const SPLIT_KINDS = ["change", "proof", "managing", "refusals", "waiting"] as const;

/** A split row's refusals: the refused calls of every class, counted where each keeps its class (`debug cost`), with no minutes of their own. */
export const refusalsOf = (row: SplitRow): { calls: number; minutes: number } =>
  ({ calls: Object.entries(row).reduce((sum, [key, share]) => sum + (key === "key" ? 0 : (share as { refused?: number }).refused ?? 0), 0), minutes: 0 });

/** The split of a workstream: its arcs' lines added together, and the ratio of managing to change by minutes. */
export function splitOf(root: string, name: string): Pick<Retro, "split" | "managingToChange"> {
  const split = Object.fromEntries(SPLIT_KINDS.map((kind) => [kind, { calls: 0, minutes: 0 }])) as Retro["split"];
  for (const row of readSplit(root, name) as SplitRow[]) {
    if (row.key.includes(" · part ")) continue;
    for (const kind of SPLIT_KINDS) { const share = kind === "refusals" ? refusalsOf(row) : row[kind]; split[kind].calls += share.calls; split[kind].minutes = Math.round((split[kind].minutes + share.minutes) * 10) / 10; }
  }
  return { split, managingToChange: split.change.minutes > 0 ? Math.round((split.managing.minutes / split.change.minutes) * 100) / 100 : null };
}

/** The split as the line the close prints. */
export const splitLine = (one: Pick<Retro, "split" | "managingToChange">): string =>
  `split · ${SPLIT_KINDS.map((kind) => `${kind} ${one.split[kind].calls} calls ${one.split[kind].minutes}m`).join(" · ")} · managing to change ${one.managingToChange === null ? "not known (no change minutes)" : `${one.managingToChange} to 1`}`;

type Row = Record<string, unknown>;
const text = (value: unknown): string | null => (typeof value === "string" && value ? value : null);
const num = (value: unknown): number => (typeof value === "number" && Number.isFinite(value) ? value : 0);

/** The v 1 rows of one workstream, hook log and usage log, rotated file first, each row once by its id. */
function rowsOf(root: string, name: string): Row[] {
  const seen = new Set<string>();
  const out: Row[] = [];
  for (const log of ["hooks.jsonl", USAGE_LOG]) {
    for (const file of logFiles(join(telemetryFolder(root), log))) {
      for (const raw of readFileSync(file, "utf8").split("\n")) {
        if (!raw.trim()) continue;
        try {
          const one = JSON.parse(raw) as Row;
          if (one.v !== 1 || !rowInWorkstream(one, name)) continue;
          const id = text(one.id);
          if (id) { if (seen.has(id)) continue; seen.add(id); }
          out.push(one);
        } catch { /* a torn line is skipped */ }
      }
    }
  }
  return out;
}

/** The shape patterns an arc's log shows between its opening and its PROPOSED → DECIDED line: each of the developer's words and each card's answer is a line. */
const SHAPE: Record<string, RegExp> = {
  "names-replaced": /already written|replac|renam|existing name|one name/i,
  "fields-cut-or-restored": /\b(cut|restor|dropp?e?d?|remov)/i,
  "panel-overturned": /panel|overturn|blocked/i,
};

function shapeOf(ws: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const arc of arcIdsOf(ws)) {
    for (const line of readJsonl(logFileOf(ws, arc))) {
      const one = line as { kind?: string; note?: string } | undefined;
      if (!one) continue;
      if (one.kind === "status" && /PROPOSED\s*→\s*DECIDED/.test(one.note ?? "")) break;
      if (one.kind !== "header" && one.kind !== "answered" && one.kind !== "note") continue;
      for (const [pattern, re] of Object.entries(SHAPE)) if (re.test(one.note ?? "")) out[pattern] = (out[pattern] ?? 0) + 1;
    }
  }
  return out;
}

function retroOf(ws: string, root: string): Retro {
  const name = basename(ws);
  const rows = rowsOf(root, name);
  const retro: Retro = { v: 1, workstream: name, at: new Date().toISOString(), stages: {}, works: {}, outcomes: {}, checks: {}, parts: {}, commands: {}, shape: shapeOf(ws), ungated: [], ...splitOf(root, name) };
  const part = (id: string) => (retro.parts[id] ??= { repo: null, work: null, starts: 0, needsYou: 0, modelMs: 0, plannedMs: null });
  const helpers = new Map<string, Set<string>>();
  const panels = { parts: new Set<string>(), arcs: new Set<string>() };
  const ordered = [...rows].sort((a, b) => String(a.at).localeCompare(String(b.at)));
  for (const one of ordered) {
    const mtype = text(one.mtype);
    // A row's `deliverable` names the piece it was spent on; a row written before the rename names it `part`.
    const id = text(one.deliverable ?? one.part);
    const work = text(one.work);
    if (mtype === "TURN") {
      const stage = stageOf(text(one.skill), work) ?? "none";
      const s = (retro.stages[stage] ??= { turns: 0, ms: 0 }); s.turns += 1; s.ms += num(one.ms);
      const w = (retro.works[work ?? "none"] ??= { turns: 0, ms: 0 }); w.turns += 1; w.ms += num(one.ms);
      if (id) {
        part(id).modelMs += num(one.ms);
        const agent = text(one.agent);
        if (agent) helpers.set(id, (helpers.get(id) ?? new Set()).add(agent));
      }
    } else if (mtype === "CHECK") {
      const check = text(one.check);
      if (!check) continue;
      const c = (retro.checks[check] ??= { runs: 0, denies: 0, retried: 0 });
      c.runs += 1;
      if (one.verdict === "DENY") { c.denies += 1; if (text(one.retryOf)) c.retried += 1; }
    } else if (mtype === "COMMAND" || mtype === "TEST") {
      const call = (one.call ?? {}) as Record<string, unknown>;
      const key = [text(call.group), text(call.action)].filter(Boolean).join(" ") || String(text(call.program));
      // Only a code part's own tests failing and then passing inside that part are its red first: no pattern counts them.
      // Any other test or build that failed and was run again counts.
      const own = work === "CODE" || !!id?.startsWith("code-");
      if (own && mtype === "COMMAND" && isTestCommand({ script: text(call.program), group: text(call.group), action: text(call.action) } as never)) continue;
      if (own && mtype === "TEST") continue;
      const c = (retro.commands[key] ??= { runs: 0, failed: 0, retried: 0, refused: 0 });
      c.runs += 1;
      if (mtype === "TEST") { if (text(one.status) && one.status !== "SUCCESS") c.failed += 1; }
      else if (one.exit === 2) c.refused += 1; else if (one.exit !== null && one.exit !== undefined && num(one.exit) !== 0) c.failed += 1;
      if (text(one.retryOf)) c.retried += 1;
    } else if (mtype === "PANEL") {
      // A PANEL ROW GATES WHAT IT NAMES: its part, and its arc (RULE.DEVEX.WORKSPACE.485), so a release part counts as gated by a row naming either.
      if (id) panels.parts.add(id);
      if (rowArcAddress(one)) panels.arcs.add(String(rowArcAddress(one)));
    }
  }
  for (const [id, agents] of helpers) part(id).starts = agents.size;
  for (const arc of arcIdsOf(ws)) {
    for (const line of readJsonl(logFileOf(ws, arc))) {
      const one = line as { kind?: string; row?: string | null } | undefined;
      if (!one?.kind) continue;
      if ((OUTCOMES as readonly string[]).includes(one.kind)) {
        retro.outcomes[one.kind] = (retro.outcomes[one.kind] ?? 0) + 1;
        if (one.kind === "needs-you" && one.row) part(one.row).needsYou += 1;
      }
    }
    if (!existsSync(goFileOf(ws, arc))) continue;
    renameGo(ws, arc);
    const plan = readJson(goFileOf(ws, arc)) as { parts?: Array<{ id: string; repo: string; work: string; minutes: number | null; entries?: string[] }> } | null;
    for (const one of plan?.parts ?? []) {
      const p = part(one.id);
      p.repo = one.repo; p.work = one.work; p.plannedMs = one.minutes === null ? null : one.minutes * 60000;
      const arcs = [arc, ...(one.entries ?? []).map((ref) => ref.split("/")[0])];
      if (one.work === "RELEASE" && !panels.parts.has(one.id) && !arcs.some((name) => panels.arcs.has(name))) retro.ungated.push(`release part ${one.id} has no panel row`);
    }
    if (!panels.arcs.has(arc) && plan?.parts?.length) retro.ungated.push(`${arc} go has no panel row on its preview`);
  }
  return retro;
}

/** Whether a count stands out against earlier workstreams': at least two, and a rate past one and a half times theirs; where they never had the pattern, two is enough. */
function stands(bad: number, n: number, before: Tally): boolean {
  if (bad < 2 || n === 0) return false;
  if (before.n === 0) return true;
  // 3 / 2 by whole numbers: exactly one and a half times does not stand out.
  return bad * before.n * 2 > 3 * before.bad * n;
}

function findingsOf(now: Retro, earlier: Retro[]): string[] {
  const out: string[] = [];
  // A panel is convened at the release gate and the design gate, so a gate without one is a finding whatever earlier workstreams did.
  for (const line of now.ungated) out.push(`gate:${line}`);
  if (!earlier.length) return out;
  const sum = (pick: (r: Retro) => Tally): Tally => earlier.reduce((t, r) => { const x = pick(r); return { n: t.n + x.n, bad: t.bad + x.bad }; }, { n: 0, bad: 0 });
  const allDenies = Object.values(now.checks).reduce((t, c) => t + c.denies, 0);
  for (const [name, c] of Object.entries(now.checks)) {
    const before = sum((r) => ({ n: r.checks[name]?.runs ?? 0, bad: (r.checks[name]?.retried ?? 0) }));
    if (stands(c.retried, c.runs, before)) { out.push(`check:${name} refuses a call again after it was retried`); continue; }
    const share = sum((r) => ({ n: Object.values(r.checks).reduce((t, x) => t + x.denies, 0), bad: r.checks[name]?.denies ?? 0 }));
    if (allDenies >= 3 && stands(c.denies, allDenies, share)) out.push(`check:${name} holds a larger share of the refused calls than before`);
  }
  for (const [key, c] of Object.entries(now.commands)) {
    const before = sum((r) => ({ n: r.commands[key]?.runs ?? 0, bad: (r.commands[key]?.failed ?? 0) + (r.commands[key]?.retried ?? 0) + (r.commands[key]?.refused ?? 0) }));
    if (stands(c.failed + c.retried + c.refused, c.runs, before)) out.push(`command:${key} fails and is run again, or is refused for how it was typed`);
  }
  const launches = Object.values(now.parts);
  const startsNow = { n: launches.length, bad: launches.reduce((t, p) => t + (p.starts > 1 ? 1 : 0) + p.needsYou, 0) };
  const startsBefore = sum((r) => ({ n: Object.keys(r.parts).length, bad: Object.values(r.parts).reduce((t, p) => t + (p.starts > 1 ? 1 : 0) + p.needsYou, 0) }));
  if (stands(startsNow.bad, startsNow.n, startsBefore)) {
    const works = [...new Set(launches.filter((p) => p.starts > 1 || p.needsYou).map((p) => p.work ?? "none"))];
    for (const work of works) out.push(`brief:${work} parts launched again, or reports needing you, more than before`);
  }
  const sizes = new Map<string, { off: number; n: number }>();
  for (const p of launches) {
    if (!p.repo || !p.work || !p.plannedMs || !p.modelMs) continue;
    const key = `${p.repo}|${p.work}`;
    const one = sizes.get(key) ?? { off: 0, n: 0 };
    one.n += 1;
    if (p.modelMs > 2 * p.plannedMs || p.modelMs < p.plannedMs / 2) one.off += 1;
    sizes.set(key, one);
  }
  for (const [key, one] of sizes) if (one.off === one.n && one.n >= 1) out.push(`part-size:${key} model time is far from the plan's`);
  for (const [pattern, count] of Object.entries(now.shape)) {
    const before = sum((r) => ({ n: 1, bad: r.shape?.[pattern] ?? 0 }));
    if (count >= 2 && before.n > 0 && count * before.n * 2 > 3 * before.bad) out.push(`ideate:${pattern} the decided shape is far from its first preview`);
  }
  return out;
}

/** Reads the workstream's rows beside earlier workstreams' retro.json, writes this one's retro.json and raises one suggestion for each pattern that stands out. Returns the titles raised. */
function retrospective(ws: string, root: string): string[] {
  const here = basename(ws);
  const closed = workstreamsDir(root, "closed");
  const earlier: Retro[] = [];
  if (existsSync(closed)) {
    for (const name of readdirSync(closed)) {
      if (name === here) continue;
      const one = readJson(join(closed, name, "retro.json")) as Retro | null;
      if (one && one.v === 1) earlier.push(one);
    }
  }
  const now = retroOf(ws, root);
  writeWhole(join(ws, "retro.json"), `${JSON.stringify(now, null, 2)}\n`);
  const file = suggestionsFileOf(ws);
  const records = readJsonl(file).filter((line): line is Suggestion => !!line && typeof line === "object");
  const raised: string[] = [];
  for (const finding of findingsOf(now, earlier)) {
    const title = `${RETRO_PREFIX}${finding}`;
    if (records.some((one) => one.title === title)) continue;
    const next = Math.max(0, ...records.map((one) => Number(/^s(\d+)$/.exec(one.id)?.[1] ?? 0))) + 1;
    const record: Suggestion = { id: `s${next}`, title, state: "raised", preview: null, words: null };
    if (suggestionFaults(record, cardName(record.id)).length) continue;
    records.push(record);
    raised.push(`${cardName(record.id)} ${title}`);
  }
  if (raised.length) writeJsonl(file, records);
  return raised;
}

/** One worktree of the workstream's set: its folder, and what it holds that a removal would lose. */
export type WorktreeState = { path: string; dirty: boolean; unpushed: boolean; unmerged: boolean };

/** The permanent branches: a commit one of them holds on the remote is merged. */
const PERMANENT = /^\s*origin\/(?:main|uat|qa|develop)$/m;

const gitOut = (cwd: string, args: string[]): string | null => {
  try { return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; }
};

/**
 * THE WORKTREES OF A WORKSTREAM GO WHEN IT CLOSES (F12.43, RULE.DEVEX.WORKSPACE.819). The set stands in `<workspace>/.worktrees/<workstream folder>/<repository>`.
 * Each member is read: `git status --porcelain` for uncommitted work, and whether its HEAD is reachable from a remote branch
 * (`git branch -r --contains HEAD`); no remote holding it means the commits are unpushed. A member that is clean and pushed is merged work that
 * only needs removing once a permanent branch holds it. Nothing here removes anything and nothing is forced: the close removes a set
 * whose every member is clean and merged, by `spnutils workspace worktree remove <number>`, and refuses any other.
 */
export function worktreesOf(root: string, ws: string): WorktreeState[] {
  const set = join(root, ".worktrees", basename(ws));
  if (!existsSync(set)) return [];
  return readdirSync(set)
    .map((name) => join(set, name))
    // A link in the set is a sibling checkout the set reads, never a worktree of its own.
    .filter((path) => !lstatSync(path).isSymbolicLink() && existsSync(join(path, ".git")))
    .map((path) => ({
      path,
      dirty: (gitOut(path, ["status", "--porcelain"]) ?? "x") !== "",
      unpushed: (gitOut(path, ["branch", "-r", "--contains", "HEAD"]) ?? "") === "",
      unmerged: !PERMANENT.test(gitOut(path, ["branch", "-r", "--contains", "HEAD"]) ?? ""),
    }));
}

/** The refusal naming each worktree still standing and what it holds, or null where none stands. */
export function worktreeRefusal(root: string, ws: string): string | null {
  const standing = worktreesOf(root, ws).filter((one) => one.dirty || one.unpushed || one.unmerged);
  if (!standing.length) return null;
  const number = basename(ws).split("-")[0];
  const what = (one: WorktreeState): string =>
    one.dirty ? "has uncommitted changes: save them as a patch under the arc's work folder, commit or drop them first"
      : one.unpushed ? "holds commits no remote branch has: push them first"
        : "holds commits no permanent branch has: merge them first";
  return `${standing.length === 1 ? "a worktree of this workstream still stands" : `${standing.length} worktrees of this workstream still stand`}: ` +
    `${standing.map((one) => `${one.path} ${what(one)}`).join(" · ")}. Once each one is clean and merged the close removes the set, ` +
    `by \`spnutils workspace worktree remove ${number}\`; it never forces, and a recursive delete is never the way (F12.43)`;
}

/** A repository's newest landed full run, with when it started, and the workstream's newest commit there; a stale run is the first older one. */
export type StaleRun = { repo: string; part: string; started: string; commit: string; committed: string; arc: string };

/**
 * THE FULL RUN IS NEWER THAN THE LAST COMMIT (RULE.DEVEX.WORKSPACE.778). For each repository a go's full run has landed in, the start of its
 * newest landed full part, read from the arc's log (`<part> started`), is compared with the newest commit in `<root>/<repo>` whose message
 * names the workstream. A later commit is a change the full run did not prove. A repository git cannot read, or with no such commit, passes.
 */
export function staleFullRuns(root: string, ws: string, commitOf: (repo: string) => { sha: string; at: string } | null = (repo) => newestCommit(root, repo, basename(ws))): StaleRun[] {
  const newest = new Map<string, { part: string; started: string; arc: string }>();
  for (const arc of arcIdsOf(ws)) {
    let plan; try { plan = readGo(ws, arc); } catch { plan = null; }
    if (!plan) continue;
    const startedAt = new Map<string, string>();
    for (const line of readJsonl(logFileOf(ws, arc)) as Array<{ at?: string; kind?: string; note?: string }>) {
      const match = line.kind === "go" && typeof line.note === "string" ? /^(full-\S+) started$/.exec(line.note) : null;
      if (match && line.at) startedAt.set(match[1], line.at);
    }
    for (const part of plan.parts) {
      if (part.work !== "TEST" || !part.id.startsWith("full-") || part.state !== "landed") continue;
      const started = startedAt.get(part.id);
      if (!started) continue;
      const held = newest.get(part.repo);
      if (!held || Date.parse(started) > Date.parse(held.started)) newest.set(part.repo, { part: part.id, started, arc });
    }
  }
  const out: StaleRun[] = [];
  for (const [repo, run] of newest) {
    const commit = commitOf(repo);
    if (commit && Date.parse(commit.at) > Date.parse(run.started)) out.push({ repo, ...run, commit: commit.sha, committed: commit.at });
  }
  return out;
}

/** A file the switch-back writes: a manifest, the workspace file or the lockfile, anywhere in the repository. */
const PINS_FILE = /(?:^|\/)(?:package\.json|pnpm-workspace\.yaml|pnpm-lock\.yaml)$/;

/**
 * The newest commit on any branch of `<root>/<repo>` whose message names the workstream and that changes more than pins, or null.
 * A commit that only moves the manifests and the lockfile is the switch-back the final phase makes after its full run
 * (RULE.DEVEX.FUNCTION.143), so it is no change the full run had to prove.
 */
export function newestCommit(root: string, repo: string, workstream: string, more: readonly string[] = []): { sha: string; at: string } | null {
  const lines = gitOut(join(root, repo), ["log", "--all", "--format=%h %cI", "--fixed-strings", `--grep=${workstream}`, ...more]);
  for (const line of (lines ?? "").split("\n").filter(Boolean)) {
    const [sha, at] = line.split(" ");
    if (!sha || !at) continue;
    const files = (gitOut(join(root, repo), ["show", "--name-only", "--format=", sha]) ?? "").split("\n").filter(Boolean);
    if (files.length > 0 && files.every((file) => PINS_FILE.test(file))) continue;
    return { sha, at };
  }
  return null;
}

/** The refusal naming each repository whose newest full run is older than its last commit, and the next full run to start. */
export function staleRefusal(ws: string, stale: readonly StaleRun[]): string | null {
  if (!stale.length) return null;
  const next = (run: StaleRun): string => { const n = /-(\d+)$/.exec(run.part); return `${run.part.replace(/-\d+$/, "")}-${n ? Number(n[1]) + 1 : 2}`; };
  return stale.map((run) => `${run.repo}'s newest full run, ${run.part}, started ${run.started}, before its last commit for ${basename(ws)}, ${run.commit} at ${run.committed}; ` +
    `derive the plan again and start its next full run, \`workstream go start ${basename(ws)}/${run.arc} ${next(run)}\``).join(" · ") +
    " (RULE.DEVEX.WORKSPACE.778)";
}

/** The refusal naming each suggestion that reads raised or shaped, the retrospective's included, or null where none does. */
function openRefusal(ws: string): string | null {
  const open = suggestionsOf(ws).filter(suggestionOpen);
  if (!open.length) return null;
  return `${open.length === 1 ? "a suggestion" : `${open.length} suggestions`} still read${open.length === 1 ? "s" : ""} raised or shaped: ${open.map(suggestionName).join(" · ")}. ` +
    "Decide, park or drop each with `workstream decision state set` before the workstream closes (RULE.DEVEX.WORKSPACE.489)";
}

/**
 * A CLOSE LEAVES NO TREE ON A LOCAL BUILD (RULE.DEVEX.FUNCTION.134). The workstream's builds as `spnutils` reports them,
 * and the refusal where one is pinned or the store cannot be read. A machine with no `spnutils` has no store to hold.
 */
function storeGate(root: string, name: string): { builds: StoreBuild[]; refusal: string | null } {
  const { builds, fault } = workstreamBuilds(root, name);
  if (builds === null) {
    return { builds: [], refusal: fault === null ? null : `whether a working tree still points into a local build cannot be read: ${fault.split("\n")[0]} (RULE.DEVEX.FUNCTION.134)` };
  }
  return { builds, refusal: pinRefusal(name, builds) };
}

/** What the closed workstream left on this machine, swept in the order that keeps each step safe: builds, worktrees, cache. */
function sweepLeft(root: string, name: string, builds: readonly StoreBuild[]): void {
  sweepWorkstreamBuilds(root, name, builds);
  for (const line of [...sweepLines(sweepWorktrees(root, name)), ...sweepLines(sweepCache(root, name))]) console.log(line);
}

/** `close` on a DOMAINS workstream: its owner's; the gate reads the records, and where it holds, the record is stamped CLOSED with the day and shared. */
/**
 * The retrospective of a workstream of records: its telemetry rows beside the earlier workstreams' retrospectives, and one OPEN suggestion for each pattern that stands out,
 * once. Each is kept under `.spndevex/.debug/retro/`, never inside the dataset, which refuses a file no record names.
 */
function recordRetrospective(records: string, root: string, workstream: string, login: string): string[] {
  const folder = join(root, ".spndevex", ".debug", "retro");
  const earlier = (existsSync(folder) ? readdirSync(folder) : []).filter((name) => name !== `${workstream}.json` && /^\d+\.json$/.test(name))
    .map((name) => readJson(join(folder, name)) as Retro | null).filter((one): one is Retro => one !== null && one.v === 1);
  const now = retroOf(workstream, root);
  writeWhole(join(folder, `${workstream}.json`), `${JSON.stringify(now, null, 2)}\n`);
  const held = new Set(all<any>(records, "decision").filter((one) => one.workstreamId === workstream).map((one) => one.title));
  return findingsOf(now, earlier).map((finding) => `${RETRO_PREFIX}${finding}`).filter((title) => !held.has(title)).map((title) => {
    const one = decisionRecord(records, login, workstream, { kind: "SUGGESTION", title, words: title, raisedBy: "agent" });
    saveRecord(records, "decision", one, login, "raise", { workstream });
    return `S${one.id} ${title}`;
  });
}

function closeRecord(ref: string): number {
  const { root, records, login } = writer();
  const foreign = ownerFault(records, ref, login, "a close");
  if (foreign) return refuse(foreign.replace(/\.$/, ""));
  const held = workstreamOf(records, ref);
  const folder = basename(setOf(root, ref, held.subject) ?? ref);
  // THE LOOK BACK COMES FIRST (RULE.DEVEX.WORKSPACE.483): what it raises is an open suggestion, which the gate below holds until it is decided.
  for (const line of recordRetrospective(records, root, ref, login)) console.log(`raised · ${line}`);
  const faults = closeFaults(records, ref, kpiCatalogue(root));
  // NO COMMIT SINCE THE LAST SHIP (RULE.DEVEX.WORKSPACE.778). A landing merge and the switch-back of the pins are no change a run had to prove.
  faults.push(...staleShipFaults(records, ref, (repo) => newestCommit(root, repo, `Order: ${ref}-O`, ["--no-merges"])));
  const standing = worktreeRefusal(root, folder);
  if (standing) faults.push(standing);
  const store = storeGate(root, folder);
  if (store.refusal) faults.push(store.refusal);
  if (faults.length) return refuse(`${ref} is not ready to close: ${faults.join("; ")}`);
  const day = today();
  saveRecord(records, "workstream", { ...held, status: "CLOSED", closedAt: day, updatedAt: day }, login, "close");
  console.log(`ok · ${ref} closed`);
  console.log(splitLine(splitOf(root, ref)));
  sweepLeft(root, folder, store.builds);
  // THE RECORDS REACH `develop` (RULE.DEVEX.WORKSPACE.314): merged here with no remote, by a pull request with one.
  afterSharing(() => landClosed(records, login, ref));
  return 0;
}

export function run(args: string[]): number {
  const words = readWords(args);
  const [ref, ...more] = words.paths;
  if (more.length) throw new UsageFault("takes one workstream.");
  const dataset = (() => { const where = workspaceOf(); return where ? recordsHere(where) : null; })();
  if (ref && dataset && existsSync(join(dataset, "workstreams-workstream", `${ref}.json`))) {
    if (JSON.parse(readFileSync(join(dataset, "workstreams-workstream", `${ref}.json`), "utf8")).status === "CLOSED") return refuse(`${ref} is already closed`);
    return closeRecord(ref);
  }
  const ws = workstreamNamed(ref);
  const root = workspaceOf();
  if (!root) throw new UsageFault("runs inside a workspace.");
  const held = basename(dirname(ws));
  if (held === "closed") return refuse(`${basename(ws)} is already closed`);

  // THE CLOSING BLOCK IS WRITTEN BEFORE THE CLOSE (RULE.DEVEX.WORKSPACE.206): a page found without it after its folder has moved has to be
  // opened again, so a page without it refuses here, before anything is stamped, raised or moved.
  // A SUGGESTION LEFT OPEN IS A CHOICE NOBODY MADE (RULE.DEVEX.WORKSPACE.489): the close names each one, before anything is stamped, raised or moved.
  const undecided = openRefusal(ws);
  if (undecided) return refuse(undecided);

  // NO WORK IS LOST TO A CLOSE (F12.43): a worktree holding uncommitted, unpushed or unmerged work holds it, and is named.
  const standing = worktreeRefusal(root, ws);
  if (standing) return refuse(standing);

  const store = storeGate(root, basename(ws));
  if (store.refusal) return refuse(store.refusal);

  // A DECISION IS MADE ONCE, IN A DOCUMENT (RULE.DEVEX.WORKSPACE.676): a decided card or suggestion with no `landedIn` refuses the close.
  const unlanded = unlandedItems(ws);
  if (unlanded.length) return refuse(`${unlanded.length === 1 ? "an item is" : `${unlanded.length} items are`} decided and name no line of the docs that took ${unlanded.length === 1 ? "it" : "them"}: ${unlanded.join(" · ")}. Record each with \`workstream decision land\` or \`workstream decision land\` (RULE.DEVEX.WORKSPACE.676)`);

  // WHAT THE WORK WAS FOR IS SAID BEFORE IT CLOSES (RULE.DEVEX.WORKSPACE.624): no KPI and no `noKpi`, a code the catalogue lacks, an arc KPI the workstream lacks, and a KPI change after DECIDED with no words refuse.
  const unsaid = closeValueRefusals(ws);
  if (unsaid.length) return refuse(`${basename(ws)} ${unsaid.join(" · ")}`);

  const closingPage = approachOf(ws);
  if (closingPage) {
    const missing = missingClosingBlock(readFileSync(closingPage, "utf8"));
    if (missing.length) return refuse(closingRefusal(missing));
  }

  // Each go is read against its sheets first; the gate then reads the plan again for the parts that have not landed.
  for (const arc of arcIdsOf(ws)) {
    if (!existsSync(goFileOf(ws, arc))) continue;
    if (checkGo([`${basename(ws)}/${arc}`]) !== 0) return refuse(`the go of ${arc} is not whole: \`workstream go write\` derives it again`);
  }

  // A CHANGE AFTER THE FULL RUN IS NOT PROVED (RULE.DEVEX.WORKSPACE.778): a repository whose newest full run is older than its last commit refuses.
  const stale = staleRefusal(ws, staleFullRuns(root, ws));
  if (stale) return refuse(stale);

  // The retrospective runs before the gate: it only reads rows and raises suggestions, and a refused close keeps what it raised.
  const raised = retrospective(ws, root);
  for (const line of raised) console.log(`retrospective · raised ${line}`);
  // WHERE THE WORKSTREAM'S TIME WENT is printed beside the retrospective, from the telemetry (the same split is in retro.json).
  const written = readJson(join(ws, "retro.json")) as Retro | null;
  if (written?.split) console.log(splitLine(written));

  // THE RETROSPECTIVE'S OWN SUGGESTIONS ARE HELD AGAINST THE CLOSE TOO (RULE.DEVEX.WORKSPACE.489): it raised them just above, and it does not
  // raise one whose title is already in the workstream, so the developer decides them and the next close passes.
  const left = openRefusal(ws);
  if (left) return refuse(left);

  const page = approachOf(ws);
  const target = `${workstreamsDir(root, "closed")}/${basename(ws)}`;
  const original = page ? readFileSync(page, "utf8") : null;
  if (page && original !== null) writeFileSync(page, stamped(original), "utf8");
  const verdict = gateClose({ tool_name: "Bash", tool_input: { command: `mv '${ws}' '${target}'` }, cwd: root }, { sweepsSet: true });
  if (verdict?.deny) {
    if (page && original !== null) writeFileSync(page, original, "utf8");
    console.log(verdict.deny);
    return refuse(`the close gate holds ${basename(ws)}`);
  }
  mkdirSync(dirname(target), { recursive: true });
  renameSync(ws, target);
  console.log(`ok · ${basename(ws)} closed · approach page stamped DONE · moved from ${held}/ into closed/`);
  // THE MACHINE IS CLEANED AT THE CLOSE (RULE.DEVEX.FUNCTION.136, RULE.DEVEX.WORKSPACE.819), after the folder has moved and nothing can refuse it.
  sweepLeft(root, basename(ws), store.builds);
  // A CLOSE IS A MILESTONE (RULE.DEVEX.WORKSPACE.206): the message is written right now, and the Stop hook sends back a reply that lacks it.
  console.log("Next: write the closing message now: a `# 🚀 <workstream> (<title>) is closed` heading, a line reading `&nbsp;`, one paragraph, " +
    "`### 📦 What we delivered` with bullets, `### 🧠 What we learned` with bullets, `Thank you 👍`, and one sentence that this window is done and can be retired (RULE.DEVEX.WORKSPACE.206).");
  return 0;
}
