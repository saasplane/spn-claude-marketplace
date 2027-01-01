// RESTATES: spn-foundation RULE.DEVEX.WORKSPACE.712 and RULE.DEVEX.UTILS.542 — while work is under way the agent runs the files of what it touched, and `spnutils repo prove` is the command that runs them.
//
// The write loop. After the agent writes a source file, three questions are asked in the background and answered in one line on a
// later call: is the file formatted (Prettier), does its package typecheck and lint (`spnutils apps lint`), and do the tests whose
// key reaches the file pass (`spnutils repo prove`).
//
// **IT NEVER BLOCKS A WRITE.** The call that writes returns at once: it starts a detached worker and says nothing.
// The worker leaves one line in a small folder beside the session; the next write's call picks the line up and says it, once.
//
// **ONE CHECK AT A TIME ON THE WHOLE MACHINE.** A save starts a worker, and several helpers save at once, so the workers take turns:
// the typecheck and the tests run under one lock that every session and repository shares. A worker whose file, or whose package, was
// saved again while it waited leaves that step to the newer save, so ten saves of one package cost one typecheck, not ten.
//
// **WHICH TESTS A WRITE RUNS**: the written file's own. A test file is its own suite, and a source file has the tests that mirror it
// under `tests/`, each asked as `repo prove --suite <file>`. Every other test the change reaches is the commit's and the release's to
// run: one shared file of an app reaches the app's whole suite, and a save must not cost that. Only the tiers that need nothing
// running are looped, and only in a repository whose stack has `repo prove` (`TS`). Budgets: Prettier 60 seconds, the check 180,
// each test file 300, the wait for a turn 20 minutes. A step that runs out is stopped with everything it started, says so, and is no
// failure of the code. The loop proves nothing itself.

import { createHash } from "node:crypto";
import { spawn, spawnSync, type SpawnSyncReturns } from "node:child_process";
import { existsSync, linkSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, sep } from "node:path";
import type { Payload } from "../lib/payload.ts";
import { nodeOf, readPlanRows, stackOf } from "./push-tiers.ts";

/** The tools that write a file. */
const WRITERS = new Set(["Write", "Edit", "MultiEdit"]);
/** The tiers the loop runs: the ones that start nothing. */
const LOOPED = ["unit", "component"];
/** The spellings of a test file's name, after the source file's own name. */
const SPELLINGS = [".spec.ts", ".spec.tsx", ".spec.mts", ".spec.mjs", ".spec.js", ".test.ts", ".test.tsx"];
const SOURCE = /\.(?:ts|tsx|mts|js|jsx|mjs)$/;
const TEST_FILE = /\.(?:spec|test)\.(?:ts|tsx|mts|mjs|js)$/;

/** How long a worker waits for its turn, and how often it asks. */
const WAIT_MS = 20 * 60_000;
const ASK_MS = 250;

/** The folder every session's loop shares on this machine. */
const homeOf = (): string => process.env.SPN_WRITE_LOOP_HOME || join(tmpdir(), "spn-devex-write-loop");

/** The folder the loop keeps its outcome lines in, for one session. */
function outcomesOf(session: string): string {
  return join(homeOf(), session.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80) || "-");
}

/** The file that names the newest save of a thing (a written file, a package): a worker that is no longer named leaves the step to the newer one. */
const newestOf = (kind: "file" | "package", top: string, path: string): string =>
  join(homeOf(), "newest", `${kind}-${createHash("sha1").update(`${top}\n${path}`).digest("hex")}`);

/** Whether a save is still the newest of the thing its file names. A name nobody wrote leaves the step to this save. */
function isNewest(path: string, id: string): boolean {
  try { return readFileSync(path, "utf8") === id; } catch { return true; }
}

const isRunning = (pid: number): boolean => {
  try { process.kill(pid, 0); return true; } catch (error) { return (error as NodeJS.ErrnoException).code === "EPERM"; }
};

/** Takes the machine's one turn, or answers false where it is held. The turn of a worker that no longer runs is free. */
function takeTurn(): boolean {
  const turn = join(homeOf(), "turn");
  mkdirSync(homeOf(), { recursive: true });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try { writeFileSync(turn, String(process.pid), { flag: "wx" }); return true; } catch { /* held, or left by a worker that ended */ }
    let holder = Number.NaN;
    try { holder = Number(readFileSync(turn, "utf8")); } catch { continue; }
    if (!holder || isRunning(holder)) return false;
    // Two workers can find the same ended holder: the file is taken aside first, and put back where it is by then another worker's.
    const aside = `${turn}.${process.pid}`;
    try { renameSync(turn, aside); } catch { continue; }
    const isOther = Number(readFileSync(aside, "utf8")) !== holder;
    if (isOther) { try { linkSync(aside, turn); } catch { /* a third worker holds it */ } }
    rmSync(aside, { force: true });
    if (isOther) return false;
  }
  return false;
}

const leaveTurn = (): void => { rmSync(join(homeOf(), "turn"), { force: true }); };
const pause = (ms: number): void => { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); };

/** Runs `spnutils` in a process group of its own, at a low priority, and ends the whole group where its time runs out, so no test program outlives the check. */
function runTool(args: string[], cwd: string, budget: number): SpawnSyncReturns<string> {
  const options = { cwd, encoding: "utf8" as const, maxBuffer: 64 * 1024 * 1024, timeout: budget, detached: true };
  const result = spawnSync("nice", ["-n", "10", "spnutils", ...args], options);
  if (result.error && result.pid) { try { process.kill(-result.pid, "SIGKILL"); } catch { /* the group already ended */ } }
  return result;
}

/** The tests of one written file, as absolute paths: the mirror tests it has, or itself where it is a test. Nothing where it has none. */
export function testsOfFile(top: string, file: string): string[] {
  if (stackOf(top) !== "TS" || !SOURCE.test(file)) return [];
  const node = nodeOf(top, relative(top, file));
  if (!node || node.manifest !== "spn.apps.kind.json") return [];
  const root = join(top, node.folder);
  const inside = relative(root, file).split(sep);
  if (inside[0] === "tests" && LOOPED.includes(inside[1] ?? "") && TEST_FILE.test(file)) return existsSync(file) ? [file] : [];
  if (inside[0] !== "src") return [];
  const mirror = inside.slice(1);
  const name = basename(mirror.at(-1)!).replace(SOURCE, "");
  const found: string[] = [];
  for (const tier of LOOPED)
    for (const spelling of SPELLINGS) {
      const candidate = join(root, "tests", tier, ...mirror.slice(0, -1), `${name}${spelling}`);
      if (existsSync(candidate)) found.push(candidate);
    }
  return found;
}

/** What one written file asks of the loop: the node's folder, for the typecheck, and the file's own tests. */
export type WritePlan = { folder: string; tests: string[] };

/** The plan for a written file, or null where it asks nothing: a document, a file outside a node, a stack with no `repo prove`. */
export function planOfFile(top: string, file: string): WritePlan | null {
  if (stackOf(top) !== "TS" || !SOURCE.test(file)) return null;
  const node = nodeOf(top, relative(top, file));
  if (!node || node.manifest !== "spn.apps.kind.json") return null;
  const tests = testsOfFile(top, file);
  const isTest = relative(join(top, node.folder), file).split(sep)[0] === "tests";
  return isTest && !tests.length ? null : { folder: node.folder, tests };
}

/** The outcome lines a finished worker left for a session, said once: each is removed as it is read. */
function takeOutcomes(session: string): string[] {
  const folder = outcomesOf(session);
  let names: string[];
  try { names = readdirSync(folder).filter((name) => name.endsWith(".line")).sort(); } catch { return []; }
  const lines: string[] = [];
  for (const name of names) {
    try { lines.push(readFileSync(join(folder, name), "utf8").trim()); rmSync(join(folder, name), { force: true }); } catch { /* another call took it */ }
  }
  return lines.filter(Boolean);
}

/**
 * What the loop says on this call, or null: the outcome lines of earlier writes, then it starts the proving of this write's
 * tests where it has any. `worker` is the script that runs `work` below, started detached and never waited for.
 */
export function writeLoopNote(payload: Payload, worker: string): string | null {
  const session = payload.session_id ?? "";
  const said = takeOutcomes(session);
  const file = payload.tool_input?.file_path;
  if (payload.hook_event_name !== "PostToolUseFailure" && WRITERS.has(payload.tool_name ?? "") && file) {
    try {
      const top = spawnSync("git", ["-C", dirname(file), "rev-parse", "--show-toplevel"], { encoding: "utf8" });
      const root = top.status === 0 ? top.stdout.trim() : "";
      const plan = root ? planOfFile(root, file) : null;
      if (root && plan) {
        const folder = outcomesOf(session);
        mkdirSync(folder, { recursive: true });
        const id = `${Date.now()}-${process.pid}-${Math.random().toString(36).slice(2, 6)}`;
        mkdirSync(join(homeOf(), "newest"), { recursive: true });
        writeFileSync(newestOf("file", root, relative(root, file)), id, "utf8");
        writeFileSync(newestOf("package", root, plan.folder), id, "utf8");
        const child = spawn(process.execPath, [worker, "--work", join(folder, `${id}.line`), root, relative(root, file), plan.folder, ...plan.tests.map((one) => relative(root, one))],
          { cwd: root, detached: true, stdio: "ignore" });
        child.unref();
      }
    } catch { /* a loop that cannot start says nothing and never blocks the write */ }
  }
  return said.length ? said.join("\n") : null;
}

/** The first line of a tool's output that says what went wrong, past the table and rule lines of `repo prove`. */
function firstWord(said: string, status: number | null): string {
  return said.split("\n").map((line) => line.trim()).find((line) => line && !line.startsWith("·") && !/^package\s/.test(line) && !/^-+\s/.test(line)) ?? `exit ${status}`;
}

/**
 * The worker: asks Prettier about the written file, then, in its turn, `spnutils apps lint` about its package and `spnutils repo prove`
 * about the file's own tests, each from the repository's top, and leaves one line. It leaves none where a newer save took both steps
 * over and the format is right. A `spnutils` with no `repo prove` or no `apps lint` is not a failure of the code: the line says the
 * step could not run.
 *
 * @param outcome  the file the line is left in, named by the save's id
 * @param rest  `<node folder> <test files…>`
 */
export function work(outcome: string, top: string, written: string, rest: string[]): void {
  const [folder, ...tests] = rest;
  const id = basename(outcome).replace(/\.line$/, "");
  const failures: string[] = [];
  const isMissing = (result: SpawnSyncReturns<string>, said: string): boolean =>
    (result.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT" || (result.status !== 0 && /unknown command|nice: spnutils/i.test(said));
  // 1. FORMAT: the repository's own pinned Prettier, on the one file; none installed is a skipped step.
  const prettier = join(top, "node_modules", ".bin", "prettier");
  let format = "format ok";
  if (existsSync(prettier) && existsSync(join(top, written)) && !/\.(?:md|mdx)$/.test(written)) {
    const found = spawnSync(prettier, ["--check", "--ignore-unknown", written], { cwd: top, encoding: "utf8", timeout: 60_000 });
    if (found.error) { format = "format not run"; }
    else if (found.status !== 0) { format = "format"; failures.push(`format (run \`pnpm exec prettier --write ${written}\`)`); }
  } else { format = "format not run"; }
  // 2. THE TURN: one worker at a time on the machine, and a step a newer save took over is not run.
  const ownsCheck = (): boolean => isNewest(newestOf("package", top, folder), id);
  const ownsTests = (): boolean => tests.length > 0 && isNewest(newestOf("file", top, written), id);
  const until = Date.now() + WAIT_MS;
  let hasTurn = false;
  while ((ownsCheck() || ownsTests()) && !(hasTurn = takeTurn()) && Date.now() < until) pause(ASK_MS);
  let check = "check left to a newer save";
  let proved = tests.length ? "tests left to a newer save" : "no test of its own";
  if (!hasTurn && !ownsCheck() && !ownsTests() && !failures.length) return;
  if (!hasTurn && (ownsCheck() || ownsTests())) { check = "check not run (the machine was busy)"; proved = "tests not run"; }
  if (hasTurn) {
    try {
      // 3. TYPECHECK AND LINT: `apps lint` on the package.
      if (ownsCheck()) {
        check = "check ok";
        const checked = runTool(["apps", "lint", basename(folder === "." ? top : folder)], top, 180_000);
        const said = `${checked.stdout ?? ""}\n${checked.stderr ?? ""}`;
        if (isMissing(checked, said)) check = "check not run";
        else if (checked.error) check = "check not run (out of time)";
        else if (checked.status !== 0) { check = "check"; failures.push(`check (${firstWord(said, checked.status)})`); }
      }
      // 4. THE FILE'S OWN TESTS, one file at a time.
      if (ownsTests()) {
        let ran = 0, reused = 0;
        proved = "";
        for (const test of tests) {
          const result = runTool(["repo", "prove", "--suite", test], top, 300_000);
          const said = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
          if (isMissing(result, said)) { proved = "tests not run, this spnutils has no `repo prove` yet"; break; }
          if (result.error) { proved = "tests not run (out of time)"; break; }
          for (const row of readPlanRows(result.stdout ?? "") ?? []) { ran += row.ran; reused += row.reused; }
          if (result.status !== 0) failures.push(`tests (${firstWord(said, result.status)})`);
        }
        if (!proved) proved = `${tests.length} test ${tests.length === 1 ? "file" : "files"} (ran ${ran}, reused ${reused})`;
      }
    } finally { leaveTurn(); }
  }
  const hint = tests.length ? ` Run ${tests.map((test) => `\`spnutils repo prove --suite ${test}\``).join(" and ")}.` : "";
  const line = failures.length
    ? `Write loop · ${written}: FAILED, ${failures.join("; ")}.${hint}`
    : `Write loop · ${written}: ${/not run/.test(`${check}${proved}`) ? "" : "passed, "}${format}, ${check}, ${proved}.`;
  mkdirSync(dirname(outcome), { recursive: true });
  writeFileSync(outcome, `${line.replace(/\s*\n\s*/g, " ")}\n`, "utf8");
}
