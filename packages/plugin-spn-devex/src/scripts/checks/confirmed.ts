#!/usr/bin/env node
// RESTATES: plugin-spn-devex/src/refs/devex/workspace/workstream.md S3 — execution is confirmed, never assumed.
// The ref is the source of truth. A rule change is edited there first, then here, in the same change.
//
// WHAT IT CATCHES. A session reads an open workstream, understands the plan, and starts editing a
// repository. Nobody said go. The page still reads as a proposal, the developer still thinks they are
// being shown something, and the first they learn otherwise is a diff. The failure is silent on both
// sides: the agent believes the plan is agreement, and the developer believes the plan is a plan.
//
// WHAT A GO LOOKS LIKE, so this can be checked at all. A go is the write that stores `DECIDED` on an
// arc, and it carries the developer's words (RULE.DEVEX.WORKSPACE.278 and .307):
//
//     workstream arc edit <arc> --status DECIDED --note "<the developer's words>"
//
// It leaves two marks, and the hook reads both: the status `arcs/N<nnn>/state.json` stores reads
// `DECIDED`, or `LANDED` where the close stored it, and its `log.jsonl` holds the status line that moved it out of
// `PROPOSED`, the words beside the move (`PROPOSED → DECIDED · <their words>`). A status alone is not
// enough, and neither is a move with no words: a plan the agent wrote must not pass as an agreement.
// An arc opened straight at `DECIDED` on the developer's words, as the review-fixes arc is
// (RULE.DEVEX.WORKSPACE.261), holds its go in the `opened` line. An arc moved back to `PROPOSED` needs a
// go again, so only the last move out of it counts.
//
// Nothing else counts, because nothing else is written down. A conversation is not a record: the
// window ends and the go ends with it, which is exactly the state this hook exists to make visible.
//
// WHEN IT FIRES. On every write into a MEMBER REPOSITORY — never on `.spndevex/` itself, because
// writing the plan is how a session earns the go.
//
// THE GO THAT COUNTS IS THE ONE ON THE ARC THAT NAMES THE REPOSITORY. An arc names the repositories it
// changes, in its `repos` and on its rows. A write into `spn-support-ts` is covered by a go on an arc
// that names `spn-support-ts`, and a go on an arc that builds something else covers nothing here.
// Where no arc of the window's workstreams names the repository, a go on any of them covers the write.
//
// A WORKSTREAM OF RECORDS HAS NO ARC: its go is the claimed order (RULE.DEVEX.WORKSPACE.782). A change opens only from answered decisions, and its orders are claimed
// before a repository is written; a patch ideation keeps in the workstream's worktree, on a file an order's entry names, passes before the claim.
//
// IT REFUSES, ON EVERY SUCH WRITE. A refusal is an answer: the write waits until the go is recorded, so
// nothing is built on an arc that is still PROPOSED.
//
// PORTED FROM `hooks/scripts/confirmed.py`, WHICH HAD NEVER SPOKEN. The Python printed its warning as
// plain text; the dispatcher kept only stdout it could parse as JSON, so every one of its 147 recorded
// fires was discarded. The port returns a verdict rather than printing one, which is why the same
// mistake cannot be made again — there is no round trip to lose it in. Finding F9 in this arc.

import { heldRecords } from "../lib/held-records.ts";
import { recordsOf } from "../lib/order-records.ts";
import { claimedOrderCovers, ordersIn, windowRecordWorkstreams } from "../lib/record-gates.ts";
import { currentPerson } from "../lib/person.ts";
import { readFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { windowWorkstreams } from "../lib/window.ts";
import { arcIdsOf, arcRepos, logLinesOf, moveOf, readArc, readSheet } from "../lib/workstream.ts";
import type { LogLine } from "../lib/workstream-schema.ts";
import { DEVEX, workstreamsDir } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { emit, isDir, listdir, readPayload, runAlone, workspaceRoot,
         type Payload, type Verdict } from "../lib/payload.ts";


/** The stored statuses an arc holds only after a go: the go itself, and the close's `LANDED`. */
const PAST_THE_GO: ReadonlySet<string> = new Set(["DECIDED", "LANDED"]);
const PROPOSED = "PROPOSED";

/** The words a status line carries beside its move: everything after `FROM → TO`, or the whole note where it names none. */
function wordsOf(note: unknown): string {
  const text = typeof note === "string" ? note : "";
  return (moveOf(text) ? text.replace(/^[A-Z][A-Z-]* → [A-Z][A-Z-]*/, "") : text).replace(/^[\s·:—-]+/, "").trim();
}

/** The note `arc edit` gives an `opened` line: the status it opened at, then the developer's words where it carries them. */
const OPENED_BARE = /^opened as ([A-Z][A-Z-]*)$/;
const OPENED_WITH = /^opened as ([A-Z][A-Z-]*) · ([\s\S]+)$/;

/**
 * The status an arc was opened at, as the commands record it. With no `--note`, the `opened` line says it
 * (`opened as DECIDED`). With one, the note replaces those words, so the status is the `from` of the next
 * status line's move; with no status line after it, the arc never moved and `state.json` still holds it.
 * A next line that names no move says nothing, and the arc is read as opened at `PROPOSED`, as `newArc` opens it.
 */
function openedAt(lines: readonly unknown[], at: number, status: string): string {
  const note = String((lines[at] as LogLine).note ?? "").trim();
  const bare = OPENED_BARE.exec(note) ?? OPENED_WITH.exec(note);
  if (bare) return bare[1];
  const next = lines.slice(at + 1).find((raw) => (raw as LogLine | undefined)?.kind === "status") as LogLine | undefined;
  if (!next) return status;
  return moveOf(next.note)?.from ?? PROPOSED;
}

/**
 * The developer's words of the go an arc's log holds, or null where it holds none. The go is the last move out of
 * `PROPOSED` that carries words: a status line with words beside its move, or an `opened` line whose note carries
 * them on an arc opened past `PROPOSED`, as the review-fixes arc opens at `DECIDED` (RULE.DEVEX.WORKSPACE.261).
 * The log is read in order, as `statusMoves` reads it; a status line naming no move moves from the status the log
 * last showed, and a move back to `PROPOSED` needs a go again. `release-go` reads a major release's version in
 * these words (RULE.DEVEX.WORKSPACE.069), so the two checks read one go.
 */
export function goWordsOf(lines: readonly unknown[], status: string): string | null {
  let shown: string | null = PROPOSED;
  let go: string | null = null;
  lines.forEach((raw, at) => {
    const line = raw as LogLine | undefined;
    if (!line || typeof line !== "object") return;
    if (line.kind === "opened") {
      shown = openedAt(lines, at, status);
      const note = String(line.note ?? "").trim();
      const words = OPENED_WITH.exec(note)?.[2] ?? (OPENED_BARE.test(note) ? "" : note);
      go = shown !== PROPOSED && words.length > 0 ? words : null;
      return;
    }
    if (line.kind !== "status") return;
    const move = moveOf(line.note);
    const from = move?.from ?? shown;
    const to = move?.to ?? null;
    if (from === PROPOSED && to !== PROPOSED) go = wordsOf(line.note) || null;
    if (to === PROPOSED) go = null;
    shown = to;
  });
  return go;
}

/** Whether an arc's log holds the go its status needs: its words, read by `goWordsOf`. */
export function logHoldsGo(lines: readonly unknown[], status: string): boolean {
  return goWordsOf(lines, status) !== null;
}

/**
 * The developer's words of an arc's go, or null where the arc holds none: a status past the go in `state.json`,
 * and the go's line in `log.jsonl`.
 */
export function arcGoWords(status: unknown, lines: readonly unknown[]): string | null {
  return typeof status === "string" && PAST_THE_GO.has(status) ? goWordsOf(lines, status) : null;
}

/** Whether an arc holds the developer's go: a status past it in `state.json`, and the go's line in `log.jsonl`. */
export function arcHoldsGo(status: unknown, lines: readonly unknown[]): boolean {
  return arcGoWords(status, lines) !== null;
}

/** Every folder under `workstreams/open/`, which is the state that means available now. */
function openWorkstreams(root: string): string[] {
  const folder = workstreamsDir(root, "open");
  return listdir(folder).map((name) => join(folder, name)).filter(isDir);
}

/** One arc of an open workstream as this check reads it: where it is, its status, its log, and the repositories it names. */
type ArcRead = { workstream: string; arc: string; status: unknown; lines: readonly unknown[]; repos: string[] };

/** Every arc of these workstreams, each read once from its `state.json` and `log.jsonl`. */
function arcsOf(workstreams: readonly string[]): ArcRead[] {
  return workstreams.flatMap((workstream) => arcIdsOf(workstream).map((arc) => {
    const data = readArc(workstream, arc);
    const repos = data && Array.isArray(data.rows) ? arcRepos(data) : [];
    return { workstream, arc, status: data?.status, lines: logLinesOf(workstream, arc), repos };
  }));
}

/**
 * A write into a member repository, rather than into the working state or the workspace floor.
 *
 * `.spndevex/` is deliberately excluded. Writing the plan is how a session earns a go, so a hook
 * that fired on it would refuse the very act that answers it. The workspace's own `.claude/` is
 * excluded for the same reason: wiring the window is not executing the plan.
 */
function isRepoWrite(root: string, path: string): boolean {
  const within = relative(root, resolve(path));
  if (!within || within.startsWith("..") || isAbsolute(within)) return false;
  const head = within.split("/")[0];
  return head !== "" && head !== "." && head !== DEVEX && head !== ".claude";
}

/** The folder a workstream's worktrees sit in, under the workspace: `.worktrees/<workstream>/<repo>/`. */
const WORKTREES = ".worktrees";

/** A write inside a workstream's worktree, read as the workstream, the repository and the file in it. */
export type WorktreeWrite = { workstream: string; repo: string; rel: string };

/** A path under `.worktrees/<workstream>/<repo>/<file>` as its three parts, or null where it is no such path (a main checkout, for one). */
export function worktreeWrite(root: string, path: string): WorktreeWrite | null {
  const parts = relative(root, resolve(path)).split(/[\\/]/);
  if (parts[0] !== WORKTREES || parts.length < 4 || parts.slice(1, 4).some((part) => !part || part === "..")) return null;
  return { workstream: parts[1], repo: parts[2], rel: parts.slice(3).join("/") };
}

/**
 * The folder of the open workstream, among this window's, whose arcs hold an entry that names this worktree file as
 * `<repo>:<file>`; null where none does. A file no entry names, and a worktree of a workstream the window does not work on, name none.
 */
export function workstreamNamingFile(root: string, session: string | undefined, write: WorktreeWrite): string | null {
  const own = new Set(windowWorkstreams(root, session));
  const mine = openWorkstreams(root).filter((folder) => !own.size || own.has(basename(folder)));
  const file = `${write.repo}:${write.rel}`;
  return mine.find((folder) => basename(folder) === write.workstream
    && arcIdsOf(folder).some((arc) => (readSheet(folder, arc)?.entries ?? []).some((entry) => entry?.file === file))) ?? null;
}

/** The member repository a write lands in: the first folder of its path from the workspace, or the repository of a worktree. */
function repoOfWrite(root: string, path: string): string {
  return worktreeWrite(root, path)?.repo ?? relative(root, path).split(/[\\/]/)[0];
}

// The tools whose `file_path` names a file they change.
const FILE_WRITERS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);

/** The verdict on one write into `target`: a refusal where no go covers its repository, else null. `how` names the tool that writes it. */
function goVerdict(root: string, target: string, payload: Payload, how: string): Verdict {
  if (!isRepoWrite(root, target)) return null;
  // THE GO MUST BE IN A WORKSTREAM THIS WINDOW WORKS ON (RULE.DEVEX.WORKSPACE.236). A go in another
  // window's workstream licenses nothing here. A window that works on none has no workstream to
  // name, so it is asked about the workspace as a whole and the refusal names no workstream.
  const own = new Set(windowWorkstreams(root, payload.session_id));
  const open = openWorkstreams(root);
  const workstreams = own.size ? open.filter((folder) => own.has(basename(folder))) : open;
  // THE RECORDS: a write into the dataset is how the go is earned, as `.spndevex/` is in the old shape.
  const dataset = recordsOf(root);
  if (dataset !== null && !relative(dirname(dataset), resolve(target)).startsWith("..")) return null;
  // Each workstream is read where it is held (RULE.DEVEX.WORKSPACE.314), so an older copy whose order still runs opens no repository.
  const records = heldRecords(root);
  const recorded = records === null ? [] : windowRecordWorkstreams(records, own);
  if (!workstreams.length && !recorded.length) return null;
  // A WORKTREE FILE A SHEET NAMES is written before the go: ideation keeps its change as a patch (MKT.HOOKS.498).
  // A main checkout, and a file no entry names, wait for the go as before (MKT.HOOKS.499).
  const inWorktree = worktreeWrite(root, target);
  if (inWorktree && workstreamNamingFile(root, payload.session_id, inWorktree)) return null;
  const repo = repoOfWrite(root, target);
  if (records !== null && recorded.length) {
    if (claimedOrderCovers(records, recorded, repo, currentPerson(root))) return null;
    // AN ENTRY OF AN ORDER NAMES THE FILE: the patch ideation keeps in that workstream's worktree.
    if (inWorktree && ordersIn(records, recorded.filter((id) => Number(id) === Number(/^\d+/.exec(inWorktree.workstream)?.[0] ?? NaN)))
      .some((order) => (order.patch ?? []).some((entry) => (entry.repo ?? order.repo) === inWorktree.repo && entry.path === inWorktree.rel))) return null;
    if (!workstreams.length) return { deny:
      `This write${how ? ` by ${how}` : ""} goes into ${repo}, and no order you have claimed runs there. A workstream of records is written into only under a claimed order: ` +
      `answer the decision (\`workstream decision answer\`), open the change (\`workstream change open\`), and claim its order for ${repo} (\`workstream order claim <order-id>\`). ` +
      `The gate covers every way a file is written, a shell's included (RULE.DEVEX.WORKSPACE.782).` };
  }
  if (!workstreams.length) return null;
  const arcs = arcsOf(workstreams);
  const naming = arcs.filter((one) => one.repos.includes(repo));
  if ((naming.length ? naming : arcs).some((one) => arcHoldsGo(one.status, one.lines))) return null;
  const waiting = naming.map((one) => `${basename(one.workstream)}/${one.arc} (${one.status})`);
  const names = own.size ? workstreams.map((w) => basename(w)).join(" · ") : "";
  const which = waiting.length
    ? `${waiting.join(" · ")}, the ${waiting.length === 1 ? "arc that names it, holds" : "arcs that name it, hold"} no go`
    : own.size ? `no workstream of this window records a go — ${names}` : "no open workstream records a go";
  return {
    deny:
      `This write${how ? ` by ${how}` : ""} goes into ${repo}, and ${which}. Nothing is built on an arc before the developer's go: ` +
      `show its preview, ask, and record their answer as the go — ` +
      `\`workstream arc edit <arc> --status DECIDED --note "<the developer's words>"\`. ` +
      `An arc holds a go when it reads DECIDED, RUNNING or LANDED and its log holds that line. ` +
      `A go held only in the conversation ends with the window, and the next session cannot tell ` +
      `a plan from an agreement (RULE.DEVEX.WORKSPACE.239, RULE.DEVEX.WORKSPACE.278). ` +
      `The gate covers every way a file is written, a shell's included (RULE.DEVEX.WORKSPACE.782).`,
  };
}

/** A heredoc's delimiter and what follows it on its line: `<<'EOF'`, `<<-EOF`, `<< "EOF"`. */
const HEREDOC = /<<-?\s*['"]?([A-Za-z_][A-Za-z0-9_]*)['"]?/;
/** What a script body writes with: Python's `open(…, 'w')` and `write_text`, and Node's `writeFileSync` and `appendFileSync`. */
const WRITES_IN_BODY = /open\([^)]*,\s*['"][wa]|write_text\(|writeFileSync\(|appendFileSync\(/;
/** An absolute path inside a script's text, stopping at a quote, a space or a bracket. */
const ABSOLUTE = /\/(?:[\w.@+-]+\/)+[\w.@+-]+/g;

/** A command split into its lines outside heredocs, and the heredoc bodies with the line that opened each. */
function splitHeredocs(command: string): { lines: string[]; bodies: Array<{ opener: string; body: string }> } {
  const lines: string[] = [];
  const bodies: Array<{ opener: string; body: string }> = [];
  const all = command.split("\n");
  for (let at = 0; at < all.length; at += 1) {
    lines.push(all[at]);
    const opens = HEREDOC.exec(all[at]);
    if (!opens) continue;
    const body: string[] = [];
    at += 1;
    while (at < all.length && all[at].trim() !== opens[1]) { body.push(all[at]); at += 1; }
    bodies.push({ opener: all[at - body.length - 1] ?? "", body: body.join("\n") });
  }
  return { lines, bodies };
}

/**
 * Every file a shell command writes, as far as its text says, each with the tool that writes it: a redirection's target (`>`, `>>`,
 * `&>`), `tee`'s files, the destination of `cp`, `mv`, `install` and `rsync`, `touch`'s files, and the absolute paths a Python or Node
 * script names where its text writes a file, inline in a heredoc or in a file under a workstream's `notes/*\/scripts/`. A `cd` moves
 * the folder a relative path is read from. A heredoc's body is never read as shell.
 */
export function bashWriteTargets(command: string, cwd: string, readFile: (path: string) => string | null = (path) => { try { return readFileSync(path, "utf8"); } catch { return null; } }): Array<{ path: string; how: string }> {
  const out: Array<{ path: string; how: string }> = [];
  const { lines, bodies } = splitHeredocs(command);
  let dir = cwd;
  for (const line of lines) {
    for (const part of line.split(/&&|\|\||;|\|(?!\|)/)) {
      const text = part.replace(HEREDOC, " ").trim();
      const words = text.match(/"[^"]*"|'[^']*'|\S+/g)?.map((word) => word.replace(/^['"]|['"]$/g, "")) ?? [];
      if (!words.length) continue;
      if (words[0] === "cd" && words[1]) { dir = resolve(dir, words[1]); continue; }
      // A `>` INSIDE QUOTES IS AN ARGUMENT, NOT A REDIRECTION: `node -e "[1].map((x) => x)"` writes nothing. The operators are
      // found on the text with every quoted span blanked to its length, and the target is read from the text at the same place.
      const bare = text.replace(/"[^"]*"|'[^']*'/g, (span) => `${span[0]}${" ".repeat(span.length - 2)}${span[span.length - 1]}`);
      for (const match of bare.matchAll(/(?:^|[^<>&0-9=-])(?:&>|\d?>>?)\s*(?=\S)/g)) {
        const at = match.index! + match[0].length;
        const word = /^("[^"]*"|'[^']*'|[^\s<>&|;]+)/.exec(text.slice(at))?.[1] ?? "";
        const target = word.replace(/^['"]|['"]$/g, "");
        if (target && !target.startsWith("&") && target !== "/dev/null") out.push({ path: resolve(dir, target), how: "a redirection" });
      }
      const program = words[0];
      const args = words.slice(1).filter((word) => !word.startsWith("-"));
      if (program === "tee") for (const file of args) out.push({ path: resolve(dir, file), how: "tee" });
      if (["cp", "mv", "install", "rsync"].includes(program) && args.length >= 2) out.push({ path: resolve(dir, args[args.length - 1]), how: program });
      if (program === "touch") for (const file of args) out.push({ path: resolve(dir, file), how: "touch" });
      if (/^(?:python3?|node|tsx)$/.test(program) && args[0] && /\/notes\/[^/]+\/scripts\//.test(resolve(dir, args[0]))) {
        const script = readFile(resolve(dir, args[0]));
        if (script && WRITES_IN_BODY.test(script)) for (const path of script.match(ABSOLUTE) ?? []) out.push({ path, how: `the script ${args[0]}` });
      }
    }
  }
  for (const { opener, body } of bodies) {
    if (!/\b(?:python3?|node|tsx)\b/.test(opener) || !WRITES_IN_BODY.test(body)) continue;
    for (const path of body.match(ABSOLUTE) ?? []) out.push({ path, how: "an inline script" });
  }
  return out;
}

/** Refuse a repository write that no go covers: the go on the arc that names the repository, or on any arc where none names it. */
export function checkConfirmed(payload: Payload): Verdict {
  try {
    const cwd = payload.cwd ?? process.cwd();
    // A SHELL WRITE IS A WRITE (RULE.DEVEX.WORKSPACE.782): a redirection, `cp`, `mv`, `tee` or a script into a repository passes the
    // same gate as an Edit, so the gate is not walked round by changing the tool.
    if (payload.tool_name === "Bash") {
      const command = payload.tool_input?.command ?? "";
      if (!/[>]|\b(?:tee|cp|mv|install|rsync|touch|python3?|node|tsx)\b/.test(command)) return null;   // the fast path
      const root = workspaceRoot(cwd);
      if (!root) return null;
      for (const write of bashWriteTargets(command, cwd)) {
        const verdict = goVerdict(root, write.path, payload, write.how);
        if (verdict) return verdict;
      }
      return null;
    }
    const written = payload.tool_input?.file_path;
    if (!written) return null;
    // A `Read` carries a `file_path` too, and reading a repository is not writing to it.
    if (payload.tool_name && !FILE_WRITERS.has(payload.tool_name)) return null;
    const root = workspaceRoot(cwd);
    if (!root) return null;
    return goVerdict(root, resolve(cwd, written), payload, "");
  } catch {
    return null;                                    // a check that throws is skipped, never fatal
  }
}

if (runAlone("confirmed.ts")) {
  try { emit(checkConfirmed(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
