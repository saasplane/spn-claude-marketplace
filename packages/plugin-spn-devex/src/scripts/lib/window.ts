// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Scope of work · § End-of-turn checks
// The chapter is the source of truth. A rule change is edited there first, then here, in the same change.
//
// Which workstreams a window works on (RULE.DEVEX.WORKSPACE.236), and the one reader every hook uses.
// A window is bound by the PATH a write goes to, the arc a `workstream` command writes, its first prompt,
// or a handover; never by text inside a write, and never by a read. The note is
// `.spndevex/.debug/sessions/<id>/window.json`, swept with the window's folder. The reader returns the empty
// set, never "everything", for a window with no binding, and a workstream that has left `open/` drops out of its answer.

import { heldRecords } from "./held-records.ts";
import { isRecordName, openRecordWorkstreams } from "./record-gates.ts";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { sessionDir } from "../../../../plugin-support-lib/src/lib/debug-store.ts";
import { ARCS, DEVEX, legacyWorkstreamsDir, workstreamDirOf, workstreamsDir } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { eventWorkspace, isDir } from "./payload.ts";
import { roomPath } from "./machine-home.ts";
import { endsDetached, serverWordsOf } from "./server-words.ts";
import { LOG_FILE, NOTES, findWorkstream, readQuestions, workstreamAround, workstreamsOf } from "./workstream.ts";
import { ARC_ID } from "./workstream-schema.ts";

/** How a workstream came to be this window's. */
export type BoundBy = "write" | "prompt" | "handover";

/** How a window is tied to a workstream: it owns it, or only visits it. */
export type Tie = "owns" | "visits";

type BoundMap = Record<string, { since: string; by: BoundBy; tie: Tie }>;

/** What the note holds. `wrote` is epoch milliseconds by arc path from the workspace; `told` is the last finding said, by key. */
export type WindowNote = {
  workstreams: BoundMap;
  wrote: Record<string, number>;
  told: Record<string, string>;
  /** Which welcome the session start sent this window: the whole one, or the short lead. Absent before this field. */
  welcome?: "whole" | "short";
  /** The repositories (folder names under the workspace) this window has written under, by when it first did. */
  repos: Record<string, string>;
  /** The goes this window started: `<workstream>/<lead>` it ran `go start` or `go write` for, or `<workstream>/*` a handover gave it. */
  goes: Record<string, "start" | "write" | "handover">;
  /** The developer said to stay in this window: the offer lines of the window check are muted for the rest of it. Absent before this field. */
  stay?: boolean;
  /** The one-line offer of a new window after a compaction summary (RULE.DEVEX.AGENT.182) was said in this window. Absent before this field. */
  compactOffered?: boolean;
  /** The patch ledger (RULE.DEVEX.AGENT.206): the commits since the last change review was started, as the paths each named. Absent before this field. */
  patch?: PatchLedger;
};

/** What the work is for: its purpose, the anchors it rests on (an order file, an answered card, a quoted developer line), and its scope. Every check takes its purpose and anchors from here. */
export type WorkContext = {
  purpose: string; anchors: string[]; scope: string[]; source: "order" | "go" | "card" | "request";
  /** The steps of the loop this work reaches, decided before the agent acts: a question reads, a discussion reads and discusses, a small fix reads, writes and proves, a change or a go takes all four. */
  steps?: LoopStep[];
  /** When each step was gained, so a step gained late is checked from there and never backdated. */
  stepAt?: Partial<Record<LoopStep, number>>;
};

export type LoopStep = "read" | "discuss" | "write" | "prove";
export const ALL_STEPS: readonly LoopStep[] = ["read", "discuss", "write", "prove"];

/** A proof run recorded at PostToolUse: what ran, in which project, and whether it passed. */
export type ProofRun = { at: number; kind: string; project: string; ok: boolean };

/**
 * The window's ledger, kept in its note so it survives a compaction: the commits since the last change review (the paths each named, its
 * sha and project), the reviews started and finished, the paths read, the proof runs, and the work context. Each list is capped.
 */
export type PatchLedger = {
  /** When the last prompt began its turn, and when the proposal's file was last written. */
  turnAt?: number; proposalAt?: number;
  commits: Array<{ at: number; paths: string[]; sha?: string; project?: string; lines?: number }>;
  reviews: number;
  /** When the last change review was started: commits before it are covered by it. */
  reviewAt?: number;
  /** When the last whole eight-part review pass ran: the next batch begins after it. */
  passAt?: number;
  /** The change reviews that reported, by when and by which helper (written by SubagentStop). */
  reviewed?: Array<{ at: number; agent: string }>;
  read?: string[];
  proofs?: ProofRun[];
  /** The acts that changed the world beyond the working tree: a push, a pull request opened, a merge, a release, a serve started or stopped, an install. Each is recorded from a command's own success output. */
  acts?: ActRun[];
  /** The template reviews of a page this window made: the surface review skill, or a docs check or a look at a page (RULE.DEVEX.AGENT.239). */
  templateReviews?: Array<{ at: number; page: string }>;
  /** The commands this window ran that succeeded, as the words after the program: `workstream review open`. Kept to the last 40. */
  commandRuns?: Array<{ at: number; words: string }>;
  /** The run files `spnutils apps surface review` wrote in this window, passing or failing, read back by the stop gate (RULE.SUPPORT.SURFACE.720). */
  surfaceRuns?: Array<{ at: number; file: string }>;
  work?: WorkContext;
};

/** The seven acts the ledger holds — a push, a pull request opened, a merge, a release, a serve started, a serve stopped and an install — and what a claim of each is held to. */
export type ActKind = "push" | "pr-open" | "merge" | "release" | "serve-start" | "serve-stop" | "install";
/** One act that succeeded: when, which kind, in which project, the reference its output named (a branch, a pull request address, a tag), and for a server its process id. */
export type ActRun = { at: number; kind: ActKind; project: string; ref?: string; pid?: number };

const empty = (): WindowNote => ({ workstreams: {}, wrote: {}, told: {}, repos: {}, goes: {} });

export type WelcomeForm = "whole" | "short";

const sessionKey = (id: string): string => (id || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);

/** The file that holds a window's note, `sessions/<id>/window.json`, or null for a session with no usable id. */
export function windowFile(root: string, session: string | undefined): string | null {
  const key = sessionKey(session ?? "");
  return key ? join(sessionDir(root, key), "window.json") : null;
}

/** A window's note. Absent or unreadable is an empty note, never a failure. */
export function readWindow(root: string, session: string | undefined): WindowNote {
  const file = windowFile(root, session);
  if (!file) return empty();
  try {
    const held = JSON.parse(readFileSync(file, "utf8")) as Partial<WindowNote> | null;
    // A tie missing from a note written before ties existed reads as owned, the one thing it then meant.
    const bound: BoundMap = {};
    for (const [name, one] of Object.entries(held?.workstreams && typeof held.workstreams === "object" ? held.workstreams : {}))
      bound[name] = { ...one, tie: one?.tie === "visits" ? "visits" : "owns" };
    const note: WindowNote = { workstreams: bound,
             wrote: held?.wrote && typeof held.wrote === "object" ? held.wrote : {},
             told: held?.told && typeof held.told === "object" ? held.told : {},
             repos: held?.repos && typeof held.repos === "object" ? held.repos : {},
             goes: held?.goes && typeof held.goes === "object" ? held.goes : {} };
    // A note written before the field has no welcome, and reads it absent.
    if (held?.welcome === "whole" || held?.welcome === "short") note.welcome = held.welcome;
    if (held?.stay === true) note.stay = true;
    if (held?.compactOffered === true) note.compactOffered = true;
    if (held?.patch && Array.isArray(held.patch.commits)) note.patch = { ...held.patch, commits: held.patch.commits.slice(-40), reviews: Number(held.patch.reviews) || 0 };
    return note;
  } catch { return empty(); }
}

/** Write the note whole, by a rename so a reader never meets half of it. Never throws. */
function save(root: string, session: string | undefined, note: WindowNote): void {
  const file = windowFile(root, session);
  if (!file) return;
  try {
    mkdirSync(dirname(file), { recursive: true });
    const draft = `${file}.${process.pid}.tmp`;
    writeFileSync(draft, JSON.stringify(note), "utf8");
    renameSync(draft, file);
  } catch { /* a note that cannot be written is a note that is missing, and nothing more */ }
}

/**
 * The workstream folder a path sits inside, by its place in the tree and never by what it says, or
 * null outside one. The folder itself counts (`mkdir`, a move into a state). Only this workspace's
 * own `.spndevex/workstreams/` counts, so a path in another checkout binds nothing.
 */
export function workstreamOfPath(root: string, path: string, cwd: string = root): { name: string; folder: string } | null {
  if (!path) return null;
  const absolute = resolve(isAbsolute(cwd) ? cwd : root, path);
  const within = relative(root, absolute);
  if (!within || within.startsWith("..") || isAbsolute(within)) return null;
  const found = workstreamDirOf(`${absolute}/`);
  if (!found) return null;
  const inside = relative(join(root, DEVEX), found.folder);
  return inside && !inside.startsWith("..") ? { name: found.name, folder: found.folder } : null;
}

/**
 * The arc a path writes, as the arc's data folder `<workstream>/arcs/<arc>`, or null: a path inside
 * the arc's `arcs/<arc>/` or its `notes/<arc>/`, the folder itself included.
 */
function arcOfPath(folder: string, path: string): string | null {
  const within = relative(folder, path).split("/");
  return (within[0] === ARCS || within[0] === NOTES) && within.length >= 2 && ARC_ID.test(within[1])
    ? join(folder, ARCS, within[1]) : null;
}

// The `workstream` commands that write an arc's data, as the words after `workstream`, and what names
// the arc: the arc itself, one of its cards, or a report under its notes.
const ARC_WRITES: ReadonlyArray<{ words: string[]; names: "arc" | "card" | "report" }> = [
  { words: ["arc", "edit"], names: "arc" }, { words: ["row", "add"], names: "arc" }, { words: ["row", "state", "set"], names: "arc" },
  { words: ["row", "note"], names: "arc" }, { words: ["row", "edit"], names: "arc" }, { words: ["row", "drop"], names: "arc" },
  { words: ["fact", "write"], names: "arc" }, { words: ["arc", "stamp", "write"], names: "arc" },
  { words: ["decision", "raise"], names: "arc" }, { words: ["decision", "show"], names: "card" },
  { words: ["decision", "answer"], names: "card" }, { words: ["decision", "drop"], names: "card" },
  { words: ["report", "write"], names: "report" },
];

/** The workstream a name gives (`030`, `030-page-patterns`, a folder), or the one the command stands in. */
function workstreamNamed(root: string, cwd: string, name: string | null): string | null {
  if (name) return findWorkstream(name, root, cwd);
  return workstreamAround(cwd);
}

/**
 * The arc data a `workstream` command in a shell command writes, as one path inside each arc's folder
 * (`<workstream>/arcs/N<nnn>/log.jsonl`, which every such write appends to), so the window that runs it
 * is bound and its arc recorded as a write inside the folder is (01-workstream.md § The workstream is a
 * scope of work, not a window). The arc is named as the command takes it: `<number>/N<nnn>`, or `N004` in the
 * workstream the command stands in or the one open or backlog workstream that holds it; a card as
 * `030/q12` or `q12`, whose record names its arc; a report by its path under `notes/N<nnn>/`. A command
 * that names nothing this can find writes nothing here.
 */
export function commandWrites(root: string, cwd: string, command: string): string[] {
  const out: string[] = [];
  for (const segment of command.split(/&&|\|\||[;|\n]/)) {
    const words = segment.trim().split(/\s+/).map((word) => word.replace(/^['"]|['"]$/g, ""));
    const at = words.indexOf("workstream");
    if (at < 0) continue;
    const write = ARC_WRITES.find((one) => one.words.every((word, step) => words[at + 1 + step] === word));
    if (!write) continue;
    const named = words.slice(at + 1 + write.words.length).filter((word) => word && !word.startsWith("-"));
    try {
      if (write.names === "report") {
        const report = named.at(-1);
        const ws = named.length > 1 ? workstreamNamed(root, cwd, named[0]) : null;
        const path = report ? resolve(ws ?? cwd, report) : null;
        const arc = path ? /\/notes\/(N\d+[a-z]?|ideate|follow-ups)\//.exec(path.split(sep).join("/"))?.[1] : null;
        const home = path ? workstreamOfPath(root, path, cwd)?.folder ?? null : null;
        if (arc && home) out.push(join(home, ARCS, arc, LOG_FILE));
        continue;
      }
      const ref = named[0];
      if (!ref) continue;
      const slash = ref.lastIndexOf("/");
      const id = slash > 0 ? ref.slice(slash + 1) : ref;
      const given = slash > 0 ? workstreamNamed(root, cwd, ref.slice(0, slash)) : workstreamAround(cwd);
      const holds = (ws: string): string | null => write.names === "arc"
        ? (ARC_ID.test(id) ? id : null)
        : readQuestions(ws).find((one) => one.id === id.toLowerCase())?.arc ?? null;
      const holders = given ? [given] : workstreamsOf(root).filter((ws) => write.names === "arc" ? isDir(join(ws, ARCS, id)) : holds(ws) !== null);
      if (holders.length !== 1) continue;
      const arc = holds(holders[0]);
      if (arc) out.push(join(holders[0], ARCS, arc, LOG_FILE));
    } catch { /* a command this cannot read writes nothing here */ }
  }
  return out;
}

/**
 * Record what a window's writes did to its binding: each path inside a workstream folder binds that
 * workstream, and a path inside an arc's data or notes folder records the time the arc was written.
 * Nothing is written to disk where nothing changed in the binding and no arc was written.
 *
 * @param paths  every path the tool call writes, as the call gave it, and the arc data its `workstream`
 *               commands write (`commandWrites`)
 */
export function recordWrites(root: string, session: string | undefined, cwd: string, paths: string[]): void {
  if (!windowFile(root, session)) return;
  const repos = reposWrittenUnder(root, cwd, paths);
  const found: Array<{ name: string; folder: string; arc: string | null; absolute: string }> = [];
  for (const path of paths) {
    const where = workstreamOfPath(root, path, cwd);
    if (!where) continue;
    const absolute = resolve(isAbsolute(cwd) ? cwd : root, path);
    found.push({ ...where, absolute, arc: arcOfPath(where.folder, absolute) });
  }
  const note = readWindow(root, session);
  let changed = false;
  // THE REPOSITORIES A WINDOW HAS WRITTEN UNDER, by path: the only ones whose docs findings it is told of.
  for (const repo of repos)
    if (!note.repos[repo]) { note.repos[repo] = new Date().toISOString(); changed = true; }
  if (!found.length && !changed) return;
  for (const one of found) {
    if (!note.workstreams[one.name]) {
      // THE FIRST WORKSTREAM A WINDOW WRITES INSIDE, WHEN NOTHING NAMED ONE, IS ITS OWN. Every other
      // workstream it writes inside is only visited: a window may rightly file an item in another
      // workstream while planning, and that makes it a visitor and never the one who answers for it.
      const owns = !Object.values(note.workstreams).some((held) => held.tie === "owns");
      note.workstreams[one.name] = { since: new Date().toISOString(), by: "write", tie: owns ? "owns" : "visits" };
      changed = true;
    }
    if (one.arc) { note.wrote[relative(root, one.arc)] = Date.now(); changed = true; }
  }
  if (changed) save(root, session, note);
}

/**
 * Record the goes a shell command starts or writes: `workstream go start <ws>/<lead> <part>` and `workstream go write <ws>/<lead>`.
 * THE GO-NEXT AT A TURN'S END IS ABOUT THE GOES THIS WINDOW STARTED, never another window's on the same workstream (s57).
 */
export function recordGoes(root: string, session: string | undefined, cwd: string, command: string): void {
  if (!windowFile(root, session)) return;
  const found: Array<[string, "start" | "write"]> = [];
  for (const segment of command.split(/&&|\|\||[;|\n]/)) {
    const words = segment.trim().split(/\s+/).map((word) => word.replace(/^['"]|['"]$/g, ""));
    const at = words.indexOf("workstream");
    const verb = words[at + 1] === "go" ? words[at + 2] : "";
    if (at < 0 || (verb !== "start" && verb !== "write")) continue;
    const ref = words.slice(at + 3).find((word) => word && !word.startsWith("-"));
    const slash = ref ? ref.lastIndexOf("/") : -1;
    if (!ref || slash < 1 || !ARC_ID.test(ref.slice(slash + 1))) continue;
    try {
      const ws = workstreamNamed(root, cwd, ref.slice(0, slash));
      if (ws) found.push([`${basename(ws)}/${ref.slice(slash + 1)}`, verb]);
    } catch { /* a command this cannot read starts no go here */ }
  }
  if (!found.length) return;
  const note = readWindow(root, session);
  for (const [key, how] of found) note.goes[key] = how;
  save(root, session, note);
}

/** The goes this window started or was handed, as `<workstream>/<lead>` or `<workstream>/*`. */
export function windowGoes(root: string, session: string | undefined): Set<string> {
  return new Set(Object.keys(readWindow(root, session).goes));
}

/** The member repositories (folders with an `spn.devex.repo.json`) these paths sit under, by folder name. */
function reposWrittenUnder(root: string, cwd: string, paths: string[]): string[] {
  const out = new Set<string>();
  for (const path of paths) {
    if (!path) continue;
    const within = relative(root, resolve(isAbsolute(cwd) ? cwd : root, path));
    if (!within || within.startsWith("..") || isAbsolute(within)) continue;
    const head = within.split("/")[0];
    if (head && !head.startsWith(".") && head !== "node_modules" && existsSync(join(root, head, "spn.devex.repo.json"))) out.add(head);
  }
  return [...out];
}

/** The repositories this window has written under, by folder name. Empty for a window that wrote under none. */
export function reposWritten(root: string, session: string | undefined): Set<string> {
  return new Set(Object.keys(readWindow(root, session).repos));
}

/**
 * Make a workstream the developer's words name this window's own. A visit becomes ownership here and
 * nowhere else: a write never promotes it.
 */
export function bindNamed(root: string, session: string | undefined, name: string, by: "prompt" | "handover"): void {
  if (!windowFile(root, session) || !name) return;
  const note = readWindow(root, session);
  if (note.workstreams[name]?.tie === "owns") return;
  note.workstreams[name] = { since: note.workstreams[name]?.since ?? new Date().toISOString(), by, tie: "owns" };
  // A HANDOVER GIVES THE WINDOW THE WORKSTREAM'S GOES: its next step is the one the handover was written for.
  if (by === "handover") note.goes[`${name}/*`] = "handover";
  save(root, session, note);
}

/** Record which welcome the session start sent this window. Never throws. */
export function noteWelcome(root: string, session: string | undefined, form: WelcomeForm): void {
  if (!windowFile(root, session)) return;
  const note = readWindow(root, session);
  note.welcome = form;
  save(root, session, note);
}

/** Record that the developer said to stay in this window. Never throws. */
export function noteStay(root: string, session: string | undefined): void {
  if (!windowFile(root, session)) return;
  const note = readWindow(root, session);
  if (note.stay) return;
  note.stay = true;
  save(root, session, note);
}

/** Record that the compaction-summary offer was said in this window, so it is said once. Never throws. */
export function noteCompactOffered(root: string, session: string | undefined): void {
  if (!windowFile(root, session)) return;
  const note = readWindow(root, session);
  if (note.compactOffered) return;
  note.compactOffered = true;
  save(root, session, note);
}

/** Whether the compaction-summary offer was already said in this window. */
export function windowCompactOffered(root: string, session: string | undefined): boolean {
  return readWindow(root, session).compactOffered === true;
}

/** Whether the developer said to stay in this window. */
export function windowStays(root: string, session: string | undefined): boolean {
  return readWindow(root, session).stay === true;
}

/** Clears what the window was told, so a note said before a compaction or a resume is said again. Never throws. */
export function clearTold(root: string, session: string | undefined): void {
  if (!windowFile(root, session)) return;
  const note = readWindow(root, session);
  if (!Object.keys(note.told).length) return;
  note.told = {};
  save(root, session, note);
}

/**
 * Record a workstream a handover's `also open:` names as one this window only visits. A workstream
 * the window already holds keeps its tie, so an owned one is never turned into a visit.
 */
export function bindVisited(root: string, session: string | undefined, name: string): void {
  if (!windowFile(root, session) || !name) return;
  const note = readWindow(root, session);
  if (note.workstreams[name]) return;
  note.workstreams[name] = { since: new Date().toISOString(), by: "handover", tie: "visits" };
  save(root, session, note);
}

/** Whether a name is an open workstream: a folder under `open/`, or a record that reads OPEN, which a workstream of records is named by its number. */
const isOpen = (root: string, name: string): boolean => {
  if ([workstreamsDir(root, "open"), legacyWorkstreamsDir(root, "open")].some((dir) => {
    try { return statSync(join(dir, name)).isDirectory(); } catch { return false; }
  })) return true;
  const records = isRecordName(name) ? heldRecords(root) : null;
  return records !== null && openRecordWorkstreams(records).some((one) => String(one.id) === name);
};

/**
 * Bind the workstream a command of records writes to (RULE.DEVEX.WORKSPACE.236): a window binds by where it writes, and a workstream of records is written by its
 * commands, which name it by its number or by one of its orders (`order claim 51-O1`). The first one is the window's own, and any later one is visited.
 */
export function bindRecordCommand(root: string, session: string | undefined, command: string): void {
  if (!windowFile(root, session) || !command.includes("workstream")) return;
  const found: string[] = [];
  for (const segment of command.split(/&&|\|\||[;|\n]/)) {
    const words = segment.trim().split(/\s+/).map((word) => word.replace(/^['"]|['"]$/g, ""));
    const at = words.indexOf("workstream");
    // A READ BINDS NOTHING.
    if (at < 0 || words.slice(at + 1, at + 3).some((word) => ["list", "show", "plan", "check", "status"].includes(word))) continue;
    const ref = words.slice(at + 2).find((word) => /^\d+(?:-O\d+)?$/.test(word));
    if (ref) found.push(ref.split("-")[0]);
  }
  for (const name of found.filter((one) => isOpen(root, one))) {
    const note = readWindow(root, session);
    if (note.workstreams[name]) continue;
    const owns = !Object.values(note.workstreams).some((held) => held.tie === "owns");
    note.workstreams[name] = { since: new Date().toISOString(), by: "write", tie: owns ? "owns" : "visits" };
    save(root, session, note);
  }
}

/**
 * The names of the workstreams this window OWNS that are still in `open/`, sorted. The empty list for a
 * window with no binding or no session id. Never "every open workstream".
 */
export function windowWorkstreams(root: string, session: string | undefined): string[] {
  return Object.entries(readWindow(root, session).workstreams)
    .filter(([name, one]) => one.tie === "owns" && isOpen(root, name)).map(([name]) => name).sort();
}

/** The open workstreams this window only visits: it wrote a file there, and answers for none of its cards. */
export function visitedWorkstreams(root: string, session: string | undefined): Set<string> {
  return new Set(Object.entries(readWindow(root, session).workstreams)
    .filter(([name, one]) => one.tie === "visits" && isOpen(root, name)).map(([name]) => name));
}

/** The same as a set of names, which is what the checks that take `mine` read. */
export function windowSet(root: string, session: string | undefined): Set<string> {
  return new Set(windowWorkstreams(root, session));
}

/** The arcs this window wrote after `since`, each as its absolute data folder `<workstream>/arcs/N<nnn>`. */
export function arcsWrittenSince(root: string, session: string | undefined, since: number): Set<string> {
  const out = new Set<string>();
  for (const [arc, at] of Object.entries(readWindow(root, session).wrote))
    if (at > since) out.add(join(root, arc));
  return out;
}

/**
 * Whether this window was already told this finding, and if it was not, remember that it is told now.
 *
 * @param slot     what the finding is about: `<check>|<workstream>`
 * @param finding  what it says: the cards or rows it names. The same slot with the same finding is said once;
 *                 a changed finding is said again
 * @returns true where the window has heard exactly this before, and the note should stay silent
 */
export function alreadyTold(root: string, session: string | undefined, slot: string, finding: string): boolean {
  if (!windowFile(root, session)) return false;
  const note = readWindow(root, session);
  if (note.told[slot] === finding) return true;
  note.told[slot] = finding;
  save(root, session, note);
  return false;
}

/**
 * Whether a heartbeat is due for this window (RULE.DEVEX.WORKSPACE.499): true once `everyMs` has passed since the last beat, and the
 * beat is then taken. The first call only starts the clock, so a go that has just begun is not beaten at once.
 */
export function heartbeatDue(root: string, session: string | undefined, now: number, everyMs: number): boolean {
  if (!windowFile(root, session)) return false;
  const note = readWindow(root, session);
  const last = Number(note.told["heartbeat-at"]);
  if (!Number.isFinite(last) || last <= 0) { note.told["heartbeat-at"] = String(now); save(root, session, note); return false; }
  if (now - last < everyMs) return false;
  note.told["heartbeat-at"] = String(now);
  save(root, session, note);
  return true;
}

/** A desk review this window has open: the workstream it belongs to and the surface under review (RULE.DEVEX.AGENT.238). */
export type DeskReview = { workstream: string; surface: string };

/** Open a desk review in this window; one is open at a time, and a second `open` takes the new surface. */
export function openDeskReview(root: string, session: string | undefined, workstream: string, surface: string): void {
  if (!windowFile(root, session)) return;
  const note = readWindow(root, session);
  note.told["desk-review"] = JSON.stringify({ workstream, surface });
  save(root, session, note);
}

/** The desk review this window has open, or null. */
export function deskReviewOf(root: string, session: string | undefined): DeskReview | null {
  if (!windowFile(root, session)) return null;
  try {
    const held = JSON.parse(readWindow(root, session).told["desk-review"] ?? "null") as Partial<DeskReview> | null;
    return held && typeof held.workstream === "string" && typeof held.surface === "string" ? { workstream: held.workstream, surface: held.surface } : null;
  } catch { return null; }
}

/** Close the window's desk review; the review it held, or null where none was open. */
export function closeDeskReview(root: string, session: string | undefined): DeskReview | null {
  const held = deskReviewOf(root, session);
  if (held) takeTold(root, session, "desk-review");
  return held;
}

/** Whether the window was told this slot, and forget it: the later pass that finds the finding gone reads this to record that it was fixed. */
export function takeTold(root: string, session: string | undefined, slot: string): boolean {
  if (!windowFile(root, session)) return false;
  const note = readWindow(root, session);
  if (!(slot in note.told)) return false;
  delete note.told[slot];
  save(root, session, note);
  return true;
}

/**
 * A line about a workstream opens with its folder name and the tie, so a reader with two windows open
 * knows which workstream it is and whether this window owns it or only visits it.
 */
export function named(workstream: string, text: string, tie: Tie = "owns"): string {
  return `\`${workstream}\` (${tie === "owns" ? "owned" : "visited"}) · ${text}`;
}

/** A path from the workspace, never a base name, so `approach.html` is told from the other `approach.html`. */
export function fromWorkspace(root: string, path: string): string {
  const within = relative(root, path);
  return within && !within.startsWith("..") ? within : basename(path);
}

/** The most each ledger list keeps. */
const KEEP = { commits: 40, read: 200, proofs: 30, reviewed: 20, acts: 30, templateReviews: 20, commandRuns: 40, surfaceRuns: 20 };

/** Read the ledger, change it, and write the note back; a window with no note keeps nothing. */
function amend(root: string, session: string | undefined, change: (ledger: PatchLedger) => void): void {
  if (!windowFile(root, session)) return;
  const note = readWindow(root, session);
  const ledger: PatchLedger = note.patch ?? { commits: [], reviews: 0 };
  change(ledger);
  note.patch = ledger;
  save(root, session, note);
}

/**
 * The paths a `git commit` command names after `--`, the form every commit of this workspace takes (commit by path). A commit that names
 * none names none here, and the stop check then counts it as one unnamed file.
 */
export function commitPaths(command: string): string[] {
  const at = command.indexOf(" -- ");
  if (at < 0) return [];
  const tail = command.slice(at + 4).split(/&&|\|\||[;|\n]/)[0];
  return tail.trim().split(/\s+/).map((word) => word.replace(/^['"]|['"]$/g, "")).filter((word) => word && !word.startsWith("-")).slice(0, 40);
}

/** The folder name of the repository a path sits in: the nearest folder above it holding `.git`, else its own last folder. */
export function projectOf(cwd: string): string {
  let dir = cwd;
  for (let i = 0; i < 12; i += 1) {
    if (existsSync(join(dir, ".git"))) return basename(dir);
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return basename(cwd);
}

/**
 * Put a commit on the window's patch ledger. Written at PostToolUse, from a `git commit` whose result shows a success line, so a commit
 * that failed is never counted; `sha` is that line's hash. The stop check reads this small note and never the transcript.
 */
export function noteCommit(root: string, session: string | undefined, command: string, sha = "", cwd = "", lines?: number): void {
  amend(root, session, (ledger) => {
    ledger.commits.push({ at: Date.now(), paths: commitPaths(command), ...(sha ? { sha } : {}), ...(cwd ? { project: projectOf(cwd) } : {}), ...(lines !== undefined ? { lines } : {}) });
    ledger.commits = ledger.commits.slice(-KEEP.commits);
  });
}

/** Record that a change review was started: the commits so far are covered by it, and the next patch begins after it. */
export function noteReview(root: string, session: string | undefined): void {
  amend(root, session, (ledger) => { ledger.reviewAt = Date.now(); ledger.reviews += 1; });
}

/** Record that a change review reported, written by SubagentStop. */
export function noteReviewed(root: string, session: string | undefined, agent: string): void {
  amend(root, session, (ledger) => { ledger.reviewed = [...(ledger.reviewed ?? []), { at: Date.now(), agent }].slice(-KEEP.reviewed); });
}

/** Record that a whole review pass ran: the commits so far are its batch, and the next one begins after it. */
export function notePass(root: string, session: string | undefined): void {
  amend(root, session, (ledger) => { ledger.passAt = Date.now(); });
}

/** The file a proposal is kept in: a Markdown file named for it in a workstream's notes; a workstream of records keeps it as its Overview or a page. */
export const PROPOSAL_FILE = /proposal[^/]*\.md$/i;
export const PROPOSAL_COMMAND = /\bspn-devex\s+workstream\s+(?:overview|page)\s+(?:write|add)\b/;

/** Record that the proposal's file was written now. */
export function noteProposal(root: string, session: string | undefined): void {
  amend(root, session, (ledger) => { ledger.proposalAt = Date.now(); });
}

/** Record that a prompt began a turn now. */
export function noteTurn(root: string, session: string | undefined): void {
  amend(root, session, (ledger) => { ledger.turnAt = Date.now(); });
}

/** Record a path the window read: a cheap append, kept to the last 200, so a reviewer can spot a claim about a file nobody opened. */
export function noteRead(root: string, session: string | undefined, path: string): void {
  amend(root, session, (ledger) => {
    const read = ledger.read ?? [];
    if (read[read.length - 1] === path) return;
    ledger.read = [...read.filter((one) => one !== path), path].slice(-KEEP.read);
  });
}

/** Record a proof run with its project and whether it passed. */
export function noteProof(root: string, session: string | undefined, kind: string, project: string, ok: boolean): void {
  amend(root, session, (ledger) => { ledger.proofs = [...(ledger.proofs ?? []), { at: Date.now(), kind, project, ok }].slice(-KEEP.proofs); });
}

/** Record a template review of a page: what the window looked at against its template before it can call the page ready. */
export function noteTemplateReview(root: string, session: string | undefined, page: string): void {
  amend(root, session, (ledger) => { ledger.templateReviews = [...(ledger.templateReviews ?? []), { at: Date.now(), page }].slice(-KEEP.templateReviews); });
}

/** Record a command that ran and succeeded, as the words after its program, so a changed command can be checked against a run of itself. */
/** Record the run file a surface review wrote, whatever its verdict: the stop gate reads the file itself (RULE.SUPPORT.SURFACE.720). */
export function noteSurfaceRun(root: string, session: string | undefined, file: string): void {
  amend(root, session, (ledger) => { ledger.surfaceRuns = [...(ledger.surfaceRuns ?? []), { at: Date.now(), file }].slice(-KEEP.surfaceRuns); });
}

/** The run file a `surface review` printed: its `run: <file>` line, or the path its FAIL names. Null where the output names none. */
export function surfaceRunFileOf(command: string, output: string): string | null {
  if (!/(?:^|[\s;&|(])spnutils\s+apps\s+surface\s+review\b/.test(command)) return null;
  return /^run: (\S+run\.json)\s*$/m.exec(output)?.[1] ?? /the run is (\S+run\.json)/.exec(output)?.[1] ?? null;
}

export function noteCommandRun(root: string, session: string | undefined, words: string): void {
  amend(root, session, (ledger) => { ledger.commandRuns = [...(ledger.commandRuns ?? []), { at: Date.now(), words }].slice(-KEEP.commandRuns); });
}

/** The words of the command a Bash call ran after its program (`spn-devex`, `spnutils` or another plugin's CLI): at most four, or null for any other command. */
export function commandWordsOf(command: string): string | null {
  const found = /(?:^|[\s;&|(])(?:spn-devex|spnutils|spn-surface|spn-apps|spn-infra|spn-product)\s+((?:[a-z][\w-]*)(?:\s+[a-z][\w-]*){0,3})/.exec(command);
  return found ? found[1] : null;
}

/** Record an act that succeeded, from a command's own success output. */
export function noteAct(root: string, session: string | undefined, kind: ActKind, project: string, ref?: string, pid?: number): void {
  amend(root, session, (ledger) => { ledger.acts = [...(ledger.acts ?? []), { at: Date.now(), kind, project, ...(ref ? { ref } : {}), ...(pid ? { pid } : {}) }].slice(-KEEP.acts); });
}

/**
 * The act a Bash command did, read from the command AND its own output, or null. A line of success is required, never the command alone:
 * a push shows the `a..b branch -> branch` line (or says everything is up to date), a pull request shows its address or the number
 * `spnutils repo pr open` prints, a merge says it merged (gh's line, or the ledger line of `spnutils repo pr merge`, `promote` and `backmerge`),
 * a release says it published or shows the release address. A dry run, a preview and a failed call (which never reach PostToolUse) are no act.
 */
export function actOf(command: string, output: string): { kind: ActKind; ref?: string; pid?: number } | null {
  if (/--dry-run|\s--preview\b|\s-n\s/.test(command)) return null;
  if (/(?:^|[\s;&|(])git(?:\s+-C\s+\S+)?\s+push\b/.test(command)) {
    if (/\b(?:rejected|error:|fatal:)\b/.test(output)) return null;
    const line = /^\s*(?:[0-9a-f]{7,40}\.\.\.?[0-9a-f]{7,40}|\+\s+[0-9a-f]{7,40}\.\.\.[0-9a-f]{7,40}|\*\s+\[new (?:branch|tag)\])\s+\S+\s+->\s+(\S+)/m.exec(output);
    if (line) return { kind: "push", ref: line[1] };
    if (/Everything up-to-date/.test(output)) return { kind: "push" };
    return null;
  }
  if (/\bgh\s+pr\s+create\b|\bspnutils\s+repo\s+pr\s+open\b/.test(command)) {
    const url = /https:\/\/\S+\/pull\/\d+/.exec(output)?.[0];
    const own = /✓ pull request #(\d+)\s+\S+\s.*\b(?:opened|is already open)\b/.exec(output)?.[1];
    return url ? { kind: "pr-open", ref: url } : own ? { kind: "pr-open", ref: `#${own}` } : null;
  }
  // A merge says it merged: gh's own line, or the one ledger line the spnutils merge step prints for a pull request, a promotion and a
  // merge down alike (`✓ merged pull request #<n> <org>/<repo> <head> → <base> by <method> <sha>; …`).
  if (/\bgh\s+pr\s+merge\b|\bspnutils\s+repo\s+(?:pr\s+merge|promote|backmerge)\b/.test(command)) {
    const done = /(?:Merged|Squashed and merged|Rebased and merged)\s+pull request\s+\S*?#?(\d+)\b|Pull request\s+\S*?#?(\d+)\s+(?:was\s+)?merged/i.exec(output);
    return done ? { kind: "merge", ref: `#${done[1] ?? done[2]}` } : null;
  }
  if (/(?:^|[\s;&|(])git(?:\s+-C\s+\S+)?\s+merge\b/.test(command) && !/--abort|--continue/.test(command))
    return /^(?:Merge made by|Fast-forward\b|Updating [0-9a-f]+\.\.[0-9a-f]+)/m.test(output) ? { kind: "merge" } : null;
  if (/\bgh\s+release\s+create\b/.test(command)) {
    const url = /https:\/\/\S+\/releases\/\S+/.exec(output)?.[0];
    return url ? { kind: "release", ref: url } : null;
  }
  if (/\b(?:spnutils|spn-devex)\s+(?:apps|infra|plugin|plugins)\s+release\b|\bspnutils\s+release\b/.test(command))
    return /\b(?:published|released)\b/i.test(output) && !/\b(?:nothing to|would publish|would release|no changes|failed)\b/i.test(output) ? { kind: "release" } : null;
  // A SERVE STARTED OR STOPPED, AND AN INSTALL (RULE.DEVEX.AGENT.218): a handover lists what runs from these. A call that printed an error is no act.
  const broken = /\b(?:error|failed|fatal|EADDRINUSE)\b/i.test(output);
  // A SERVER STARTED DETACHED IS KEPT ONLY WHERE THE COMMAND PRINTED ITS PROCESS ID (`… & disown; echo "pid $!"`): without it nothing can say it stopped.
  if (endsDetached(command) && command.includes("$!")) {
    const pid = Number(/^(?:pid[ :=]*)?(\d{2,7})\s*$/im.exec(output)?.[1] ?? 0);
    if (pid && !broken) return { kind: "serve-start", ref: serverWordsOf(command), pid };
  }
  const app = /\bspnutils\s+apps\s+(?:dev|start|serve|stop|down)\s+(?:--?\S+\s+)*([\w@/.-]+)/.exec(command)?.[1];
  if (/\bspnutils\s+apps\s+(?:dev|start|serve)\b/.test(command)) return broken ? null : { kind: "serve-start", ...(app ? { ref: app } : {}) };
  if (/\bspnutils\s+apps\s+(?:stop|down)\b/.test(command)) return broken ? null : { kind: "serve-stop", ...(app ? { ref: app } : {}) };
  if (/\bclaude\s+plugins?\s+(?:install|update)\b|\bspnutils\s+(?:workspace|repo)\s+agent-sync\b/.test(command))
    return broken || !output.trim() ? null : { kind: "install" };
  return null;
}

/** A server's record as `spnutils apps dev` and `start` write it, one file for each server in the machine home's `run/` folder. */
export type ServerRecord = { pid: number; started: string; checkout?: string; code?: string; port?: number | null };

/** How far apart a serve on the ledger and a server record may be and still be the same start: the record is written a few seconds either side of the call. */
const SERVE_MATCH_MS = 180_000;

/** Every server record the machine holds; an unreadable one is left out, and a missing folder is no record. */
export function serverRecords(folder: string = roomPath("run")): ServerRecord[] {
  try {
    return readdirSync(folder).filter((name) => name.endsWith(".json")).flatMap((name) => {
      try {
        const held = JSON.parse(readFileSync(join(folder, name), "utf8")) as ServerRecord;
        return Number.isInteger(held.pid) && held.pid > 0 && typeof held.started === "string" ? [held] : [];
      } catch { return []; }
    });
  } catch { return []; }
}

/** Whether a process still runs: signal 0 reaches it, or is refused only because it is another user's. */
export function processAlive(pid: number): boolean {
  try { process.kill(pid, 0); return true; } catch (failure) { return (failure as NodeJS.ErrnoException).code === "EPERM"; }
}

/** Give each serve on the ledger that has no process id the one its record holds: the record nearest in time, from the same checkout where one is, and never one another serve holds. */
export function pidsFor<T extends { at?: number; kind: string; project: string; pid?: number }>(acts: ReadonlyArray<T>, records: ReadonlyArray<ServerRecord>): T[] {
  const taken = new Set(acts.flatMap((act) => (act.pid ? [act.pid] : [])));
  return acts.map((act) => {
    if (act.kind !== "serve-start" || act.pid || act.at === undefined) return act;
    const near = records.filter((one) => !taken.has(one.pid) && Math.abs(Date.parse(one.started) - act.at!) <= SERVE_MATCH_MS);
    const own = near.filter((one) => basename(one.checkout ?? "") === act.project);
    const best = (own.length ? own : near).sort((a, b) => Math.abs(Date.parse(a.started) - act.at!) - Math.abs(Date.parse(b.started) - act.at!))[0];
    if (!best) return act;
    taken.add(best.pid);
    return { ...act, pid: best.pid };
  });
}

/** Write the process ids found for the window's serves back to its ledger, while their records are still there to read. */
export function pinServes(root: string, session: string | undefined): void {
  const waiting = (patchOf(root, session).acts ?? []).some((act) => act.kind === "serve-start" && !act.pid && Date.now() - act.at < SERVE_MATCH_MS * 2);
  if (!waiting) return;
  const records = serverRecords();
  if (records.length) amend(root, session, (ledger) => { ledger.acts = pidsFor(ledger.acts ?? [], records); });
}

/** One server the window started: its name, its process id where one is known, and whether it still runs. */
export type Serve = { name: string; pid?: number; running: boolean };

/**
 * Each server the window started and did not stop by a command, with whether it runs now. A known process id is read from the process
 * table, so a server that was killed, crashed or stopped by another window is not listed as running; one with no id runs until a stop names it.
 */
export function servesOf(acts: ReadonlyArray<{ at?: number; kind: string; project: string; ref?: string; pid?: number }> | undefined,
  records: ReadonlyArray<ServerRecord> = serverRecords(), alive: (pid: number) => boolean = processAlive): Serve[] {
  const held = new Map<string, { name: string; pid?: number }>();
  for (const act of pidsFor(acts ?? [], records)) {
    const name = act.ref ?? act.project;
    if (act.kind === "serve-start") held.set(name, { name, ...(act.pid ? { pid: act.pid } : {}) });
    else if (act.kind === "serve-stop") {
      if (act.pid) { for (const [key, one] of held) if (one.pid === act.pid) held.delete(key); }
      else if (act.ref) held.delete(name);
      else held.clear();
    }
  }
  return [...held.values()].map((one) => ({ ...one, running: one.pid ? alive(one.pid) : true }));
}

/** What still runs, one label each: the server's name, with its process id where it is known. */
export function runningNow(acts: Parameters<typeof servesOf>[0], records?: ReadonlyArray<ServerRecord>, alive?: (pid: number) => boolean): string[] {
  return servesOf(acts, records, alive).filter((one) => one.running).map((one) => (one.pid ? `${one.name} (pid ${one.pid})` : one.name));
}

/** The process ids a `kill` names that this window's ledger holds as servers it started. */
export function killedServes(command: string, acts: ReadonlyArray<{ kind: string; pid?: number }> | undefined): number[] {
  const named = [...command.matchAll(/(?:^|[;&|(\n])\s*kill\s+((?:-\w+\s+)*(?:-?\d+\s*)+)/g)].flatMap((found) => found[1].split(/\s+/).map((word) => Math.abs(Number(word))));
  const started = new Set((acts ?? []).flatMap((act) => (act.kind === "serve-start" && act.pid ? [act.pid] : [])));
  return [...new Set(named.filter((pid) => started.has(pid)))];
}

/** Set the work context: what the work is for and what it rests on. A context from an order, a go or a card is not replaced by the last request. */
export function setWork(root: string, session: string | undefined, work: WorkContext): void {
  amend(root, session, (ledger) => {
    const held = ledger.work;
    if (held && held.source !== "request" && work.source === "request") return;
    if (held && held.purpose === work.purpose && held.source === work.source) return;
    // An order, a go or a card takes all four steps; the last request reads only, until the window writes.
    const steps = work.steps ?? (work.source === "request" ? ["read"] : [...ALL_STEPS]);
    const now = Date.now();
    // A step the window already gained keeps its time: a new request never takes a step away or backdates one.
    const kept = held?.stepAt ?? {};
    const stepAt: Partial<Record<LoopStep, number>> = {};
    const all = new Set<LoopStep>([...steps, ...(held?.steps ?? [])] as LoopStep[]);
    for (const step of all) stepAt[step] = kept[step] ?? now;
    ledger.work = { ...work, steps: [...all], stepAt };
  });
}

/** The work context a command sets for the window that ran it: an answered card or a go. Outside a window it sets nothing, and it never fails the command. */
export function contextFrom(work: WorkContext): void {
  try {
    const session = (process.env.CLAUDE_CODE_SESSION_ID ?? "").trim(), root = eventWorkspace(process.cwd());
    if (session && root) setWork(root, session, work);
  } catch { /* a context that cannot be kept is a window that hears less */ }
}

/**
 * An ask can move up a step, a question turning into "so fix it": the work context gains the step, and its check starts there, never backdated.
 * A window that writes a file gains Write and Prove from that write on.
 */
export function addSteps(root: string, session: string | undefined, gained: readonly LoopStep[]): void {
  amend(root, session, (ledger) => {
    const work: WorkContext = ledger.work ?? { purpose: "", anchors: [], scope: [], source: "request", steps: ["read"], stepAt: { read: Date.now() } };
    const have = new Set<LoopStep>(work.steps ?? ["read"]);
    const stepAt = { ...(work.stepAt ?? {}) };
    let changed = false;
    for (const step of gained) if (!have.has(step)) { have.add(step); stepAt[step] = Date.now(); changed = true; }
    if (!changed && ledger.work) return;
    ledger.work = { ...work, steps: [...have], stepAt };
  });
}

/** The window's patch ledger: commits not yet covered by a review, the reads, the proofs and the work context. Empty where none is kept. */
export function patchOf(root: string, session: string | undefined): PatchLedger {
  return readWindow(root, session).patch ?? { commits: [], reviews: 0 };
}

/** The proof commands a ledger records, by name: the pattern over a command, and the kind it is recorded as. */
export const PROOFS: ReadonlyArray<[RegExp, string]> = [
  [/\btsc\b(?!\w)/, "tsc"], [/\bvitest\b/, "vitest"], [/\bspnutils\s+apps\s+(?:test|lint|verify)\b/, "apps-test"],
  [/\bstorybook\s+build\b/, "storybook-build"], [/\bspnutils\s+data\s+validate\b/, "dataset-check"],
  [/\bspnutils\s+artifacts\s+check\b/, "artifacts-check"], [/\bdocs\s+book\s+check\b/, "book-check"],
  [/\bnode\s+\S*run\.mjs\b/, "plugin-suites"],
  [/\binfra\s+validate\b/, "infra-validate"], [/\binfra\s+test\b/, "infra-test"],
];

/** The kind of proof a command runs, or null. */
export function proofKind(command: string): string | null {
  for (const [pattern, kind] of PROOFS) if (pattern.test(command)) return kind;
  return null;
}

/** The purpose, anchors and scope an order file states: its title, the developer's words in its "Asked by" row, and the repositories it names. Null where it has no title. */
export function workOfOrder(text: string, file: string): WorkContext | null {
  const title = /^#\s+(.+)$/m.exec(text)?.[1]?.trim();
  if (!title) return null;
  const asked = /^\|\s*Asked by\s*\|\s*(.+?)\s*\|\s*$/m.exec(text)?.[1] ?? "";
  const repos = /^\|\s*Repositor(?:y|ies)\s*\|\s*(.+?)\s*\|\s*$/m.exec(text)?.[1] ?? "";
  const quoted = [...asked.matchAll(/"([^"]{12,160})"/g)].map((one) => one[1]).slice(0, 4);
  const scope = [...repos.matchAll(/`([^`]+)`/g)].map((one) => one[1]).slice(0, 4);
  return { purpose: title.slice(0, 200), anchors: [file, ...quoted], scope, source: "order" };
}
