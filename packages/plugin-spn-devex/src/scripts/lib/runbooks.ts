// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/07-operate.md § Runbooks — one construct for every recurring moment
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The runbooks the installed plugins carry, read from the heads of their pages. A runbook is a page of the book, copied into the
// plugin that owns it under `refs/runbooks/`; this reads those copies and authors nothing. `spn-devex runbook list|show` print them, and the hooks
// name one at its moment through `momentOf` and `runbookLine`.

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { resolve } from "node:path";
import { workstreamsDir } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { closing, moves } from "../checks/split-plan.ts";
import { eventWorkspace, type Payload } from "./payload.ts";
import { alreadyTold, windowFile } from "./window.ts";
import { type Places, refRoots } from "./work-map.ts";

/** A step of a runbook. `cut` names the one kind of release cut a step belongs to, `registry` or `local`; absent, every cut runs it. */
export type RunbookStep = { id: string; do: string; command: string | null; rule: string | null; cut?: "registry" | "local" };
/** The kind of release cut a moment is: `local` for a `--local` build, `registry` for any other release, null where the moment is no release. */
export type Cut = "registry" | "local" | null;
export type Runbook = {
  id: string; title: string; stage: string; owner: string; version?: number;
  /** The spn-devex version whose release changed the steps, where the head names one; an open order written before it is behind (RULE.DEVEX.WORKSPACE.779). */
  changedIn?: string;
  triggers: string[]; steps: RunbookStep[];
  doneWhen: { check: string | null; artifact: string | null };
  blocking: boolean; trust: boolean;
  /** The page the head came from. */
  file: string;
};

/** The plugins whose references a runbook may sit in (`PLUGIN_OF` in work-map.ts names the same four, and this plugin). */
const PLUGINS = ["devex", "apps", "surface", "infra"];

/** The head of a runbook page (the `spn:plugin` head of type RUNBOOK), or null where it has none that reads. */
export function parseRunbook(text: string, file: string): Runbook | null {
  const found = /^<!--\s*spn:plugin\s*(\{[\s\S]*?\})\s*-->/.exec(text);
  if (!found) return null;
  try {
    const head = JSON.parse(found[1]) as Partial<Runbook> & { type?: string };
    if (head.type !== "RUNBOOK") return null;
    if (typeof head.id !== "string" || typeof head.title !== "string" || !Array.isArray(head.triggers) || !Array.isArray(head.steps)) return null;
    return {
      id: head.id, title: head.title, stage: String(head.stage ?? ""), owner: String(head.owner ?? ""), version: head.version,
      ...(typeof head.changedIn === "string" ? { changedIn: head.changedIn } : {}),
      triggers: head.triggers.map(String), steps: head.steps as RunbookStep[],
      doneWhen: { check: head.doneWhen?.check ?? null, artifact: head.doneWhen?.artifact ?? null },
      blocking: head.blocking === true, trust: head.trust === true, file,
    };
  } catch { return null; }
}

/** The folders that hold runbook pages: every installed plugin's `refs/runbooks`, and the checkout's, where `places` names one. */
export function runbookRoots(places: Places = {}): string[] {
  const out: string[] = [];
  for (const plugin of PLUGINS) for (const dir of refRoots(plugin, places)) {
    const at = join(dir, "runbooks");
    if (existsSync(at) && !out.includes(at)) out.push(at);
  }
  return out;
}

/** Every runbook the roots hold, once for each id (the first root wins), sorted by id. */
export function loadRunbooks(roots: readonly string[] = runbookRoots()): Runbook[] {
  const byId = new Map<string, Runbook>();
  for (const root of roots) {
    let names: string[] = [];
    try { names = readdirSync(root).filter((name) => name.endsWith(".md")).sort(); } catch { continue; }
    for (const name of names) {
      const one = parseRunbook(readFileSync(join(root, name), "utf8"), join(root, name));
      if (one && !byId.has(one.id)) byId.set(one.id, one);
    }
  }
  return [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
}

/** A runbook by its id, else by the one trigger a word or phrase names (case aside, a phrase that is part of a trigger). Null where none or several fit. */
export function findRunbook(all: readonly Runbook[], key: string): Runbook | null {
  const wanted = key.trim().toLowerCase();
  const byId = all.find((one) => one.id === wanted);
  if (byId) return byId;
  const exact = all.filter((one) => one.triggers.some((trigger) => trigger.toLowerCase() === wanted));
  if (exact.length === 1) return exact[0];
  const part = all.filter((one) => one.triggers.some((trigger) => trigger.toLowerCase().includes(wanted)));
  return part.length === 1 ? part[0] : null;
}

/**
 * The runbook a shell command is the moment of, or null. A commit or a push, a pull request opened or merged, a release, a handover and a
 * close each have one; the command is read, never run. The id is the runbook's, so a plugin that does not carry it says nothing.
 */
export function momentOf(command: string): string | null {
  const at = "(?:^|[\\s;&|(])";
  if (new RegExp(`${at}(?:gh\\s+pr\\s+(?:create|merge)|spnutils\\s+repo\\s+(?:pr\\s+(?:open|merge)|promote|backmerge))\\b`).test(command)) return "pr-and-merge";
  if (new RegExp(`${at}git(?:\\s+-C\\s+\\S+)?\\s+(?:commit|push)\\b`).test(command)) return "commit-and-push";
  if (new RegExp(`${at}(?:spnutils\\s+apps\\s+release|release-plugins\\.mjs)\\b`).test(command)) return "candidate-and-release";
  if (new RegExp(`${at}spn-devex\\s+workstream\\s+handover\\b`).test(command)) return "handover";
  if (new RegExp(`${at}spn-devex\\s+workstream\\s+close\\b`).test(command)) return "close-and-retire";
  return null;
}

/** The one line that names a runbook at its moment: what it is, and the command that shows its steps. */
export function runbookLine(one: Runbook): string {
  return `Runbook \`${one.id}\` is this moment (${one.title}): read its steps with \`spn-devex runbook show ${one.id}\` and follow them; ` +
    `${one.blocking ? "a step marked blocking is not skipped" : "none of its steps is blocking"}.`;
}

/** The runbook a prompt gives the go for a release to, or null: the words of a go beside the word release. */
export function releaseGoOf(prompt: string): string | null {
  return /\b(?:go|approved?|ship it|cut)\b/i.test(prompt) && /\breleas(?:e|es|ed|ing)\b/i.test(prompt) ? "candidate-and-release" : null;
}

/** The runbook for a moment, from the installed ones, or null where no plugin carries it. */
export function runbookFor(id: string | null, roots?: readonly string[]): Runbook | null {
  if (!id) return null;
  try { return loadRunbooks(roots).find((one) => one.id === id) ?? null; } catch { return null; }
}

/**
 * Every runbook a shell command is a moment of: the one `momentOf` names, and beside it the moments a tool event raises on its own. A merged pull
 * request (`spnutils repo pr merge`, a promotion or a merge down, which are no dry run, or a raw `gh pr merge`), a published release (`gh release
 * create`, an apps release, the plugins' release) and a pushed tag raise `milestone`; a pushed branch
 * raises `pr-and-merge`, so a branch pushed with no pull request is told how one is opened. The command is read, never run.
 */
export function momentsOf(command: string): string[] {
  const at = "(?:^|[\\s;&|(])";
  const out: string[] = [];
  const first = momentOf(command);
  if (first) out.push(first);
  const push = new RegExp(`${at}git(?:\\s+-C\\s+\\S+)?\\s+push\\b([^;&|\\n]*)`).exec(command);
  if (push) {
    const words = push[1].trim().split(/\s+/).filter((word) => word && !word.startsWith("-"));
    const named = words[1] ?? "";
    const tag = /(?:^|\s)--(?:tags|follow-tags)\b/.test(push[1]) || /^v?\d+\.\d+\.\d+/.test(named) || /^refs\/tags\//.test(named);
    if (tag) out.push("milestone");
    else if (named && !["main", "develop", "uat", "qa"].includes(named.replace(/^.*:/, ""))) out.push("pr-and-merge");
  }
  const merges = new RegExp(`${at}gh\\s+pr\\s+merge\\b`).test(command)
    || (new RegExp(`${at}spnutils\\s+repo\\s+(?:pr\\s+merge|promote|backmerge)\\b`).test(command) && !/\s--dry-run\b/.test(command));
  if (merges || new RegExp(`${at}gh\\s+release\\s+create\\b`).test(command) || first === "candidate-and-release") out.push("milestone");
  if (merges) out.push("pr-and-merge");
  return [...new Set(out)];
}

/** Every runbook a tool event is a moment of: a shell command's (`momentsOf`), and a helper about to start (an Agent or Task call) raises `helper-order`. */
export function eventMoments(payload: Payload): string[] {
  const command = (payload.tool_input as { command?: string } | undefined)?.command;
  if (payload.tool_name === "Bash" && command) {
    const closes = (() => { try { return moves(command).some(([, to]) => closing(resolve(payload.cwd ?? process.cwd(), to))); } catch { return false; } })();
    return closes ? ["close-and-retire"] : momentsOf(command);
  }
  return payload.tool_name === "Agent" || payload.tool_name === "Task" ? ["helper-order"] : [];
}

/** The file that keeps when each moment passed in a window, beside its note. */
function momentsFile(root: string, session: string | undefined): string | null {
  const note = windowFile(root, session);
  return note ? join(dirname(note), "moments.json") : null;
}

function readMoments(root: string, session: string | undefined): Record<string, number> {
  const file = momentsFile(root, session);
  if (!file) return {};
  try { return JSON.parse(readFileSync(file, "utf8")) as Record<string, number>; } catch { return {}; }
}

/** Keep that a moment passed now; a later passing replaces the earlier. */
function recordMoment(root: string, session: string | undefined, id: string): void {
  const file = momentsFile(root, session);
  if (!file) return;
  try { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify({ ...readMoments(root, session), [id]: Date.now() })); } catch { /* a window that cannot keep it hears less */ }
}

/** A step's standing in the window's checklist. */
export type StepStatus = "open" | "done" | "waived" | "na";
export type ChecklistStep = { status: StepStatus; evidence?: string; words?: string };
/** One runbook's checklist for a window: the version it was raised at, and each step by id. */
export type Checklist = { version: number | null; raised: number; steps: Record<string, ChecklistStep> };

function checklistFile(root: string, session: string | undefined): string | null {
  const note = windowFile(root, session);
  return note ? join(dirname(note), "checklist.json") : null;
}

/** The window's checklist on disk: per runbook, per step, its status and evidence (RULE.DEVEX.WORKSPACE operate: a blocking step is not skipped). */
export function readChecklist(root: string, session: string | undefined): Record<string, Checklist> {
  const file = checklistFile(root, session);
  if (!file) return {};
  try { return JSON.parse(readFileSync(file, "utf8")) as Record<string, Checklist>; } catch { return {}; }
}

function writeChecklist(root: string, session: string | undefined, all: Record<string, Checklist>): void {
  const file = checklistFile(root, session);
  if (!file) return;
  try { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(all, null, 2)); } catch { /* a window that cannot keep it is not refused by it */ }
}

/**
 * Raise a blocking runbook's checklist when its moment passes: every step open. A checklist already raised stays as it is while a step is open or
 * the runbook's version has not changed; once every step is resolved, the next passing raises it afresh.
 */
export function raiseChecklist(root: string, session: string | undefined, one: Runbook, cut: Cut = null): void {
  if (!one.blocking) return;
  const all = readChecklist(root, session);
  const held = all[one.id];
  const resolved = held && Object.values(held.steps).every((step) => step.status !== "open");
  if (held && !resolved && held.version === (one.version ?? null)) return;
  // A STEP OF THE OTHER CUT IS NOT THIS CUT'S: a local cut never runs a dry run, which refuses `--local`, nor a registry cut the store install.
  const of = (step: RunbookStep): StepStatus => (cut && step.cut && step.cut !== cut ? "na" : "open");
  all[one.id] = { version: one.version ?? null, raised: Date.now(), steps: Object.fromEntries(one.steps.map((step) => [step.id, { status: of(step) }])) };
  writeChecklist(root, session, all);
}

/** Mark one step of a runbook's checklist; a waiver needs the developer's words. Returns the refusal, or null once written. */
export function markStep(root: string, session: string | undefined, id: string, step: string, status: Exclude<StepStatus, "open">, evidence: string | null, words: string | null): string | null {
  const all = readChecklist(root, session);
  const list = all[id];
  if (!list) return `no checklist of ${id} is raised in this window; it is raised when the runbook's moment passes.`;
  const ids = Object.keys(list.steps);
  const key = /^\d+$/.test(step) ? ids[Number(step) - 1] : step;
  if (!key || !list.steps[key]) return `${id} has no step "${step}"; its steps are ${ids.join(", ")}.`;
  if (status === "waived" && !words) return "a waiver needs the developer's words (--words \"…\").";
  if (status === "done" && !evidence) return "a step is done with its evidence (--evidence \"…\"): the command run, the file, the result.";
  list.steps[key] = { status, ...(evidence ? { evidence } : {}), ...(words ? { words } : {}) };
  writeChecklist(root, session, all);
  return null;
}

/** The newest write to any arc's log under the open workstreams, in milliseconds; 0 where none. */
function newestLog(root: string): number {
  let newest = 0;
  const open = workstreamsDir(root, "open");
  let streams: string[] = [];
  try { streams = readdirSync(open); } catch { return 0; }
  for (const stream of streams) {
    const arcs = join(open, stream, "arcs");
    let names: string[] = [];
    try { names = readdirSync(arcs); } catch { continue; }
    for (const arc of names) { try { newest = Math.max(newest, statSync(join(arcs, arc, "log.jsonl")).mtimeMs); } catch { /* no log */ } }
  }
  return newest;
}

/**
 * What a runbook owes once its moment passed and its done-when is not met, as findings for the Stop hook. Only a done-when the plugin can read from
 * the tree is judged: `milestone` is done when an arc's log was written after the moment. Any other runbook's done-when is a check or an artifact
 * the window answers for, and is not read here.
 */
export function unmetMoments(root: string, session: string | undefined): { check: string; message: string }[] {
  const passed = readMoments(root, session);
  const out: { check: string; message: string }[] = [];
  if (passed.milestone !== undefined && newestLog(root) < passed.milestone) {
    const one = runbookFor("milestone");
    if (one) out.push({ check: "runbook-milestone", message: `A milestone passed this window (a pull request merged, a release shipped or a tag was pushed) and no arc's log has a note after it. ${runbookLine(one)} Its done-when: ${one.doneWhen.artifact ?? "its steps done"}.` });
  }
  // A BLOCKING RUNBOOK WITH A STEP STILL OPEN stops the reply, once for each set of open steps; a step is done with evidence, waived with the developer's words, or not applicable.
  for (const [id, list] of Object.entries(readChecklist(root, session))) {
    const one = runbookFor(id);
    if (!one?.blocking) continue;
    const open = Object.entries(list.steps).filter(([, step]) => step.status === "open").map(([key]) => key);
    if (!open.length || alreadyTold(root, session, `checklist|${id}`, open.join(","))) continue;
    out.push({ check: "runbook-step-open", message: `Runbook \`${id}\` is blocking and its moment passed this window; steps still open: ${open.join(", ")}. Do them, then \`spn-devex runbook step ${id} <step> done --evidence "…"\` (or \`waive --words "the developer's words"\`, or \`na --evidence "why"\`). \`spn-devex runbook show ${id}\` prints the checklist.` });
  }
  return out;
}

/** The cut a release moment is: `local` where the command builds with `--local`, else `registry`; null for any other moment. */
export function cutOf(id: string, payload: Payload): Cut {
  if (id !== "candidate-and-release") return null;
  const command = (payload.tool_input as { command?: string } | undefined)?.command ?? "";
  return /(?:^|\s)--local\b/.test(command) ? "local" : "registry";
}

/**
 * The runbook note: a tool event that is the moment of a runbook (a commit or push, a pull request opened or merged, a release, a pushed branch or
 * tag, a helper about to start, a handover, a close) is told which runbook to follow, once for each runbook in a window. It reads the event and never
 * runs it, and it never refuses. The moment is kept, so the Stop hook can name a runbook whose done-when is still unmet.
 */
export function runbookNote(payload: Payload): string | null {
  const root = eventWorkspace(payload.cwd ?? process.cwd());
  const lines: string[] = [];
  for (const id of eventMoments(payload)) {
    const found = runbookFor(id);
    if (!found) continue;
    if (root && payload.session_id) { recordMoment(root, payload.session_id, id); raiseChecklist(root, payload.session_id, found, cutOf(id, payload)); }
    if (root && payload.session_id && alreadyTold(root, payload.session_id, `runbook|${found.id}`, found.id)) continue;
    lines.push(runbookLine(found));
  }
  return lines.length ? lines.join("\n") : null;
}
