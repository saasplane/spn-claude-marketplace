#!/usr/bin/env node
// RESTATES: spn-foundation RULE.DEVEX.WORKSPACE.496 — an after-close batch runs its whole suite under `after-close-<NNN>-<n>`; RULE.DEVEX.WORKSPACE.207 — no source or test file changes while a test run for
// that repository is in flight, and a whole suite runs at the go's named points, never per change.
//
// Refuses a write under a repository's `src` or `tests` while a test command for that repository has
// a start file under `.spndevex/.debug/sessions/<id>/pending/`, which `lib/bash-timing.ts` writes before a
// timed Bash command. The design is in the hooks chapter, § Edits during tests.
//
// A whole suite run under the name `after-close-<NNN>-<n>` passes while workstream `<NNN>` is closed and holds a decided suggestion: a suggestion
// decided after a close runs as an after-close batch with no arc and no go (RULE.DEVEX.WORKSPACE.496).
//
// Refuses a whole suite, by any runner the repository uses, unless a baseline, full or proof run of a go is running for that
// repository: `workstream go start` marks one running in the lead arc's `go.json`. A narrowed run always passes.

import { heldRecords } from "../lib/held-records.ts";
import { approvedReleaseFor, ordersIn, windowRecordWorkstreams } from "../lib/record-gates.ts";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { bashWrites } from "./doc-check.ts";
import { markAge } from "./split-plan.ts";
import { emit, readPayload, runAlone, workspaceRoot, type Payload, type Verdict } from "../lib/payload.ts";
import { sessionDir } from "../../../../plugin-support-lib/src/lib/debug-store.ts";
import { repoOf } from "../../../../plugin-support-lib/src/lib/timing.ts";
import { isRunnerRun, loadPrograms, readCommand, TEST_RUNNERS, type Reading } from "../lib/command-reader.ts";
import { readGo } from "../lib/go-plan.ts";
import { windowWorkstreams } from "../lib/window.ts";
import { arcIdsOf, readJsonl, suggestionsFileOf, workstreamsOf } from "../lib/workstream.ts";
import { PHASE_WORDS, phaseOfGo, type GoPart, type GoPlan } from "../lib/workstream-schema.ts";

/**
 * The harness's longest timeout for a foreground Bash call, in milliseconds. A start file older than
 * this has no call behind it, and is not read as a run.
 */
export const RUN_BOUND_MS = 600_000;

/** The folders of a repository a test run reads. */
const GUARDED = ["src", "tests"];
const GUARDED_SEGMENT = new RegExp(`(?:^|/)(?:${GUARDED.join("|")})/`);
const NAMES_GUARDED = new RegExp(`(?:^|[^\\w-])(?:${GUARDED.join("|")})(?:[^\\w-]|$)`);
// A command that names a runner may run a whole suite: `spnutils`, `nx`, or one of `TEST_RUNNERS`.
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- pattern built from this script's own constants and escaped text, never outside input
const NAMES_RUNNER = new RegExp(`(?:^|[^\\w.-])(?:spnutils|nx|${TEST_RUNNERS.map((name) => name.replace(/\./g, "\\.")).join("|")})(?:[^\\w.-]|$)`);

/** One test run that is going: its call (program, group, action; no arguments), its repository, when it started, and its start file. */
export type TestRun = { command: string; repo: string; startedAt: number; file: string };

/**
 * A path under a `src` or `tests` folder, or a command that names either word. A command is judged
 * by the paths it writes, and only one that names a guarded folder can write under it.
 */
export function applies(path: string, command: string): boolean {
  return GUARDED_SEGMENT.test(path.split(sep).join("/")) || NAMES_GUARDED.test(command) || NAMES_RUNNER.test(command);
}

/** An nx target that runs tests: `test`, or one tier of it, such as `test:integration`. */
const isTestTarget = (name: string): boolean => name === "test" || name.startsWith("test:");

/** The targets `nx run-many` was given, from `-t`, `--target` or `--targets`, with `=` or a space. */
function targetsOf(args: string): string[] {
  const words = args.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (let at = 0; at < words.length; at += 1) {
    const option = /^(?:-t|--targets?)(?:=(.*))?$/.exec(words[at]);
    if (!option) continue;
    const value = option[1] ?? words[at + 1] ?? "";
    out.push(...value.split(",").map((name) => name.trim()).filter(Boolean));
  }
  return out;
}

/** Whether `spnutils repo prove` with these words runs test files: `--plan`, `show`, `push`, `prune`, `seed` and a help ask run none. */
function provesFiles(args: string): boolean {
  const words = args.split(/\s+/).filter(Boolean);
  if (words.some((word) => word === "--plan" || word === "--help" || word === "-h")) return false;
  return !["show", "push", "prune", "seed"].includes(words[0] ?? "");
}

/**
 * Whether one program a command ran is a test run: `spnutils apps test`, `spnutils infra test`,
 * `spnutils repo prove` where it runs files, `nx test`, `nx run-many` with `test` among its targets, or one of `TEST_RUNNERS`.
 */
export function isTestCommand(found: Reading): boolean {
  if (isRunnerRun(found)) return true;
  if (found.script === "spnutils" && found.group === "repo" && found.action === "prove") return provesFiles(found.args ?? "");
  if (found.script === "spnutils") return (found.group === "apps" || found.group === "infra") && found.action === "test";
  if (found.script !== "nx" || !found.action) return false;
  if (found.action === "run-many") return targetsOf(found.args ?? "").some(isTestTarget);
  return isTestTarget(found.action);
}

/** The scripts a repository runs its whole suite by: they take no selection, so every call of one is whole. */
const WHOLE_RUNNERS = ["run.mjs", "test-all.mjs"];

/**
 * Whether a test run is a whole suite: a repository's own runner, `nx run-many` over `test`, a `spnutils` test with no
 * selection after `--`, or a framework's CLI given no file or pattern. `nx test <project>` is one project's, and passes.
 */
export function isWholeSuite(found: Reading): boolean {
  if (!isTestCommand(found)) return false;
  // `repo prove` runs the files that lack a verdict for their key and is no whole suite: it is how a change is proven (RULE.DEVEX.WORKSPACE.245).
  if (found.script === "spnutils" && found.group === "repo") return false;
  if (WHOLE_RUNNERS.includes(found.script)) return true;
  const words = [found.action, ...(found.args ?? "").split(/\s+/)].filter((word): word is string => Boolean(word));
  // A command's help runs nothing.
  if (found.script === "spnutils" && words.some((word) => word === "--help" || word === "-h")) return false;
  const selection = words.indexOf("--");
  if (found.script === "spnutils") return selection < 0 || selection === words.length - 1;
  if (found.script === "nx") return found.action === "run-many";
  return !words.some((word) => !word.startsWith("-") && word !== "run" && word !== "test");
}

/**
 * The run name a whole-suite command was given, or null where it names none. `spnutils apps test <tier> <run> [<node>]` takes it second, after
 * the tier; `spnutils infra test <run>` and a repository's own runner (`node scripts/test-all.mjs <run>`) take it first.
 */
export function runNameOfCommand(found: Reading): string | null {
  const words = [found.action, ...(found.args ?? "").split(/\s+/)].filter((word): word is string => Boolean(word));
  const rest = found.script === "spnutils" ? words.filter((word) => word !== "test") : words;
  const plain: string[] = [];
  for (const word of rest) {
    if (word === "--") break;
    if (!word.startsWith("-")) plain.push(word);
  }
  return (found.script === "spnutils" && found.group === "apps" ? plain[1] : plain[0]) ?? null;
}

/**
 * Whether a run name is an after-close batch's (RULE.DEVEX.WORKSPACE.496): `after-close-<NNN>-<n>`, where workstream `<NNN>` sits in `closed/` and holds
 * at least one suggestion that reads `decided`. The same name for an open workstream, a closed one with none decided, or a name of another shape is not.
 */
export function afterCloseRun(root: string, name: string | null): boolean {
  const found = name === null ? null : /^after-close-(\d{3})-(\d+)$/.exec(name);
  if (!found) return false;
  const closed = workstreamsOf(root, ["closed"]).filter((ws) => basename(ws).startsWith(`${found[1]}-`));
  return closed.some((ws) => readJsonl(suggestionsFileOf(ws)).some((one) => (one as { state?: unknown } | undefined)?.state === "decided"));
}

/** A part of a go that lets a whole suite run: a baseline, a full run, or the proof run after the releases. */
const isSuitePart = (part: GoPart): boolean =>
  part.work === "TEST" && (part.id.startsWith("baseline-") || part.id.startsWith("full-") || part.id.startsWith("proof-"));

/** A part that is the go's proof run: TEST work, its id starting `proof-`; it runs the whole suites on what was released. */
const isProofRun = (part: GoPart): boolean => part.work === "TEST" && part.id.startsWith("proof-");

/** A part that is the go's full run: TEST work, its id starting `full-`. */
const isFullRun = (part: GoPart): boolean => part.work === "TEST" && part.id.startsWith("full-");

/** The go plans of the open workstreams, each with its workstream's folder; a plan that fails its schema is skipped. */
function openPlans(root: string): Array<{ ws: string; plan: GoPlan }> {
  const out: Array<{ ws: string; plan: GoPlan }> = [];
  for (const ws of workstreamsOf(root, ["open"]))
    for (const arc of arcIdsOf(ws)) {
      try { const plan = readGo(ws, arc); if (plan) out.push({ ws, plan }); } catch { /* a broken plan is not read */ }
    }
  return out;
}

/**
 * The name a checkout's git remote gives its repository (`git@host:org/spn-support-infra.git` is `spn-support-infra`), or null where it has no
 * remote or is no checkout. It reads the remote with git and never the network.
 */
function remoteNameOf(folder: string): string | null {
  try {
    const url = execFileSync("git", ["-C", folder, "remote", "get-url", "origin"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return /([^/:\\]+?)(?:\.git)?\/?$/.exec(url)?.[1] ?? null;
  } catch { return null; }
}

/**
 * The repository a command runs in: its member folder, or the one a workstream's worktree checks out. A worktree's repository is named by
 * its checkout's remote, where that names a member of the workspace (a folder holding `spn.devex.repo.json`), and never by the worktree's folder
 * name, which a lane may suffix (`spn-support-infra-proof`). A checkout with no remote that names a member is known by its folder.
 */
function repoAt(root: string, dir: string): string | null {
  const member = repoOf(root, dir);
  if (member) return member;
  const [first, ws, repo] = relative(root, dir).split(sep);
  if (first !== ".worktrees" || !repo) return null;
  const named = remoteNameOf(join(root, first, ws, repo));
  return named && existsSync(join(root, named, "spn.devex.repo.json")) ? named : repo;
}

/**
 * The member a command's folder names: the folder itself where it holds `spn.devex.repo.json` at the root, else the repository a workstream's
 * worktree of that name checks out, by its remote, so `cd .worktrees/<ws>/spn-x-h104 && …` is judged as `spn-x`.
 */
function memberNamed(root: string, folder: string): string {
  if (existsSync(join(root, folder, "spn.devex.repo.json"))) return folder;
  const trees = join(root, ".worktrees");
  let lanes: string[] = [];
  try { lanes = readdirSync(trees); } catch { return folder; }
  for (const ws of lanes) {
    const dir = join(trees, ws, folder);
    if (!existsSync(dir)) continue;
    const named = remoteNameOf(dir);
    if (named && existsSync(join(root, named, "spn.devex.repo.json"))) return named;
  }
  return folder;
}

/** The workstream's number, `036`, as a refusal names its go. */
const numberOf = (ws: string): string => /^\d+/.exec(basename(ws))?.[0] ?? basename(ws);

/**
 * Refuse a whole suite unless a baseline, full or proof run of a go is running for its repository. The refusal names the window's
 * go, or another open one, and the part that starts the full run; with no plan anywhere it names the command that starts one.
 */
export function checkWholeSuite(payload: Payload): Verdict {
  const command = payload.tool_input?.command;
  if (payload.tool_name !== "Bash" || !command) return null;
  const cwd = payload.cwd ?? process.cwd();
  const root = workspaceRoot(cwd);
  if (!root) return null;
  const whole = readCommand(command, cwd, loadPrograms(root), root).filter(isWholeSuite);
  if (!whole.length) return null;
  if (whole.every((found) => afterCloseRun(root, runNameOfCommand(found)))) return null;
  const folder = whole.map((found) => found.repo).find(Boolean);
  const repo = (folder ? memberNamed(root, folder) : null) ?? repoAt(root, cwd);
  const plans = openPlans(root);
  const forRepo = (part: GoPart): boolean => isSuitePart(part) && (!repo || part.repo === repo);
  if (plans.some(({ plan }) => plan.parts.some((part) => forRepo(part) && part.state === "running"))) return null;
  // A stamped spnutils run is read by one rule at every point of a go: it is admitted for a repository whose go holds any suite part
  // that is not dropped (running, ready, waiting or landed alike), since only `spnutils` leaves the stamp the push check reads
  // (RULE.DEVEX.WORKSPACE.281). A run through nx or a repository's own runner is admitted only while a suite part runs, above.
  // A stamped run is one node's tier, which a touched project owes in every phase (RULE.DEVEX.WORKSPACE.777); a full run is never one.
  const stamped = whole.every((found) => found.script === "spnutils");
  if (stamped && plans.some(({ plan }) => plan.parts.some((part) => forRepo(part) && part.state !== "dropped"))) return null;
  // A WORKSTREAM OF RECORDS HAS NO GO PLAN (RULE.DEVEX.WORKSPACE.777): a stamped run of one node is owed while an order works in the repository, and the whole
  // suite waits for the release your last review approves.
  // Each workstream is read where it is held (RULE.DEVEX.WORKSPACE.314), so an older copy whose release is approved admits no full run.
  const records = heldRecords(root);
  const recorded = records === null ? [] : windowRecordWorkstreams(records, new Set());
  if (records !== null && recorded.length) {
    if (stamped && ordersIn(records, recorded).some((order) => order.status !== "STOPPED" && (!repo || order.repo === repo))) return null;
    if (approvedReleaseFor(records, repo ?? null)) return null;
    if (!plans.length) return { deny:
      `Refused: \`${command.trim().slice(0, 117)}\` runs the whole suite, and no release of the work is approved.\n` +
      `Run your own test files, each directly. The full runs come after the last review, which \`workstream release approve <release-id>\` records (RULE.DEVEX.WORKSPACE.777).` };
  }
  const own = new Set(windowWorkstreams(root, payload.session_id));
  const named = plans.find(({ ws }) => own.has(basename(ws))) ?? plans[0];
  const quoted = command.trim().length > 120 ? `${command.trim().slice(0, 117)}…` : command.trim();
  if (!named) {
    return { deny:
      `Refused: \`${quoted}\` runs the whole suite, and no baseline or full run of a go is running.\n` +
      `Run your own test files, each directly. A whole suite runs at a go's named points, after ` +
      `\`workstream go start <workstream>/N<nnn> <part>\` marks its baseline or full run running (RULE.DEVEX.WORKSPACE.207).` };
  }
  // Once the go's releases have landed, the whole suites belong to the proof run, and the refusal names it.
  const released = named.plan.parts.every((one) => one.work !== "RELEASE" || one.state === "landed");
  const proof = released ? named.plan.parts.find((one) => forRepo(one) && isProofRun(one) && one.state !== "landed") : undefined;
  const part = proof
    ?? named.plan.parts.find((one) => forRepo(one) && isFullRun(one) && one.state !== "landed")
    ?? named.plan.parts.find((one) => forRepo(one) && !isProofRun(one) && one.state !== "landed");
  const go = `${numberOf(named.ws)}/${named.plan.lead}`;
  return { deny:
    `Refused: \`${quoted}\` runs the whole suite, and no ${proof ? "proof" : "full"} run of ${numberOf(named.ws)}'s go is running.\n` +
    `Run the part's own test files, or start the ${proof ? "proof" : "full"} run with \`workstream go start ${go} ${part?.id ?? `full-${repo ?? "<repo>"}`}\` ` +
    `(RULE.DEVEX.WORKSPACE.207).` +
    // THE FULL RUNS WAIT FOR THE LAST REVIEW (RULE.DEVEX.WORKSPACE.777): before the final phase the refusal names the phase and what opens it.
    (named.plan.final || proof ? "" : `\n${go} is in ${PHASE_WORDS[phaseOfGo(named.plan)]}: a change runs only the touched projects' specs and tiers, and the full runs ` +
      `wait for the developer's last review, which \`workstream go finish ${go} --words "…"\` records (RULE.DEVEX.WORKSPACE.777).`) };
}

/** A call as the words that name it: the program, group and action, never its arguments. */
const commandOf = (call: { program?: unknown; group?: unknown; action?: unknown }): string =>
  [call.program, call.group, call.action].filter((word): word is string => typeof word === "string" && word !== "").join(" ");

/** One reading of a start file: its repository, its call, and `suite` where `isTestCommand` judged it a test run when the file was written. */
type StartedFound = { repo?: unknown; call?: { program?: unknown; group?: unknown; action?: unknown }; suite?: unknown };

/**
 * Every test run that has a start file under `root`, younger than the bound. A start file that cannot
 * be read, or that names no repository, is not a run.
 */
export function testRuns(root: string, now = Date.now()): TestRun[] {
  // Every window's folder is looked in: a run another window started is a run.
  const windows = dirname(sessionDir(root, "-"));
  let sessions: string[];
  try { sessions = readdirSync(windows).sort(); } catch { return []; }
  const out: TestRun[] = [];
  for (const session of sessions) {
    const pending = join(sessionDir(root, session), "pending");
    let names: string[];
    try { names = readdirSync(pending).filter((name) => name.endsWith(".json")).sort(); } catch { continue; }
    for (const name of names) {
      let started: { at?: unknown; found?: unknown };
      try { started = JSON.parse(readFileSync(join(pending, name), "utf8")); } catch { continue; }
      if (!started || typeof started.at !== "number" || !Array.isArray(started.found)) continue;
      if (now - started.at > RUN_BOUND_MS) continue;
      for (const found of started.found as StartedFound[]) {
        if (!found || typeof found !== "object" || typeof found.repo !== "string" || !found.repo || found.suite !== true || !found.call || typeof found.call !== "object") continue;
        out.push({ command: commandOf(found.call), repo: found.repo, startedAt: started.at, file: join(pending, name) });
      }
    }
  }
  return out;
}

/** The repository a written path sits in, where the path is under that repository's `src` or `tests`. */
function guardedRepo(root: string, path: string): string | null {
  const repo = repoOf(root, path);
  if (!repo) return null;
  const within = relative(join(root, repo), path).split(sep);
  return within.slice(0, -1).some((part) => GUARDED.includes(part)) ? repo : null;
}

/** Every path this call writes: the `file_path` form, and the routes a shell command writes by. */
function writtenPaths(payload: Payload): string[] {
  const supplied = payload.tool_input ?? {};
  if (supplied.file_path) return [supplied.file_path];
  if (!supplied.command) return [];
  try { return bashWrites(supplied.command).map(([path]) => path); } catch { return []; }
}

export function checkTestRun(payload: Payload, now = Date.now()): Verdict {
  const cwd = payload.cwd ?? process.cwd();
  for (const written of writtenPaths(payload)) {
    const path = isAbsolute(written) ? written : resolve(cwd, written);
    const root = workspaceRoot(dirname(path)) ?? workspaceRoot(cwd);
    if (!root) continue;
    const repo = guardedRepo(root, path);
    if (!repo) continue;
    const run = testRuns(root, now).find((one) => one.repo === repo);
    if (!run) continue;
    return {
      deny:
        `Denied: a test run for \`${repo}\` is going — \`${run.command}\`, started ` +
        `${markAge(new Date(run.startedAt), now)} ago — and \`${relative(root, path)}\` is under that ` +
        `repository's \`src\` or \`tests\`. No source or test file changes while a test run for that ` +
        `repository is in flight (RULE.DEVEX.WORKSPACE.207): the run reads the tree it started on, so an ` +
        `edit made now costs the run again. Wait for the run to end, then make the edit. A document, ` +
        `another folder and another repository are open to you meanwhile. The run is known by its start ` +
        `file, \`${relative(root, run.file)}\`; one that no call closed stops counting ` +
        `${RUN_BOUND_MS / 60_000} minutes after it was written.`,
    };
  }
  return checkWholeSuite(payload);
}

if (runAlone("test-run.ts")) {
  try { emit(checkTestRun(readPayload())); } catch { /* when unsure, allow */ }
  process.exit(0);
}
