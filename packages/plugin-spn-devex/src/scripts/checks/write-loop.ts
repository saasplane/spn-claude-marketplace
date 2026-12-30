// RESTATES: spn-foundation RULE.DEVEX.WORKSPACE.712 and RULE.DEVEX.UTILS.542 — while work is under way the agent runs the files of what it touched, and `spnutils repo prove` is the command that runs them.
//
// The write loop. After the agent writes a source file, three questions are asked in the background and answered in one line on a
// later call: is the file formatted (Prettier), does its package typecheck and lint (`spnutils apps check`), and do the tests whose
// key reaches the file pass (`spnutils repo prove`).
//
// **IT NEVER BLOCKS A WRITE.** The call that writes returns at once: it starts a detached worker and says nothing.
// The worker leaves one line in a small folder beside the session; the next write's call picks the line up and says it, once.
//
// **WHICH TESTS A WRITE REACHES** is `repo prove`'s answer, never this loop's own: a test file written is its own suite
// (`--suite <file>`); any other source file of a node is asked as `--node <package> --tier <tier>` once for each looped tier (`repo prove` takes one tier at a time), which runs the owed files
// whose key has no verdict, and a written file changes the key of every file that reaches it. Only the tiers that need nothing
// running are looped, and only in a repository whose stack has `repo prove` (`TS`). Budgets: Prettier 60 seconds, the check 180,
// the tests 300; a step that runs out says so and is no failure of the code. The loop proves nothing itself.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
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

/** The folder the loop keeps its outcome lines in, for one session. */
function outcomesOf(session: string): string {
  const home = process.env.SPN_WRITE_LOOP_HOME || join(tmpdir(), "spn-devex-write-loop");
  return join(home, session.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80) || "-");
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

/** What one written file asks of the loop: the node's folder and package name, and how its tests are selected. */
export type WritePlan = { folder: string; name: string; mode: "suite" | "node"; tests: string[] };

/** The plan for a written file, or null where it asks nothing: a document, a file outside a node, a stack with no `repo prove`. */
export function planOfFile(top: string, file: string): WritePlan | null {
  if (stackOf(top) !== "TS" || !SOURCE.test(file)) return null;
  const node = nodeOf(top, relative(top, file));
  if (!node || node.manifest !== "spn.apps.kind.json") return null;
  let name = basename(node.folder === "." ? top : node.folder);
  try { const held = JSON.parse(readFileSync(join(top, node.folder, "package.json"), "utf8")) as { name?: string }; if (held.name) name = held.name; } catch { /* a node with no package.json is named by its folder */ }
  const tests = testsOfFile(top, file);
  const isTest = relative(join(top, node.folder), file).split(sep)[0] === "tests";
  if (isTest) return tests.length ? { folder: node.folder, name, mode: "suite", tests } : null;
  return { folder: node.folder, name, mode: "node", tests: [] };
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
        const child = spawn(process.execPath, [worker, "--work", join(folder, `${id}.line`), root, relative(root, file), plan.folder, plan.name, plan.mode, ...plan.tests.map((one) => relative(root, one))],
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
 * The worker: asks Prettier about the written file, `spnutils apps check` about its package and `spnutils repo prove` about the tests its
 * key reaches, each from the repository's top, and leaves one line. A `spnutils` with no `repo prove` or no `apps check` is not a failure of the
 * code: the line says the step could not run.
 *
 * @param rest  `<node folder> <package name> <suite|node> <test files…>`
 */
export function work(outcome: string, top: string, written: string, rest: string[]): void {
  const [folder, name, mode, ...tests] = rest;
  const failures: string[] = [];
  // 1. FORMAT: the repository's own pinned Prettier, on the one file; none installed is a skipped step.
  const prettier = join(top, "node_modules", ".bin", "prettier");
  let format = "format ok";
  if (existsSync(prettier) && existsSync(join(top, written)) && !/\.(?:md|mdx)$/.test(written)) {
    const found = spawnSync(prettier, ["--check", "--ignore-unknown", written], { cwd: top, encoding: "utf8", timeout: 60_000 });
    if (found.error) { format = "format not run"; }
    else if (found.status !== 0) { format = "format"; failures.push(`format (run \`pnpm exec prettier --write ${written}\`)`); }
  } else { format = "format not run"; }
  // 2. TYPECHECK AND LINT: `apps check` on the package.
  let check = "check ok";
  const checked = spawnSync("spnutils", ["apps", "check", basename(folder === "." ? top : folder)], { cwd: top, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 180_000 });
  const checkSaid = `${checked.stdout ?? ""}\n${checked.stderr ?? ""}`;
  if ((checked.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT" || (checked.status !== 0 && /unknown command/i.test(checkSaid))) { check = "check not run"; }
  else if (checked.error) { check = "check not run (out of time)"; }
  else if (checked.status !== 0) { check = "check"; failures.push(`check (${firstWord(checkSaid, checked.status)})`); }
  // 3. THE TESTS THE WRITE REACHES: `repo prove` by suite for a test file and by node and tier for any other file.
  const argv = mode === "suite" ? tests.flatMap((test) => [["repo", "prove", "--suite", test]]) : LOOPED.map((tier) => ["repo", "prove", "--node", name, "--tier", tier]);
  let ran = 0, reused = 0;
  let unavailable = false;
  for (const args of argv) {
    const result = spawnSync("spnutils", args, { cwd: top, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 300_000 });
    const said = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
    if ((result.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT" || (result.status !== 0 && /unknown command/i.test(said))) { unavailable = true; break; }
    if (result.error) { failures.push("tests (out of time)"); break; }
    for (const row of readPlanRows(result.stdout ?? "") ?? []) { ran += row.ran; reused += row.reused; }
    if (result.status !== 0) failures.push(`tests (${firstWord(said, result.status)})`);
  }
  const what = mode === "suite" ? `${tests.length} test ${tests.length === 1 ? "file" : "files"}` : `the tests ${name} owes`;
  const hint = mode === "suite" ? `spnutils repo prove --suite ${tests[0]}` : LOOPED.map((tier) => `spnutils repo prove --node ${name} --tier ${tier}`).join(" and ");
  const line = unavailable && !failures.length
    ? `Write loop · ${written}: ${format}, ${check}; tests not run, this spnutils has no \`repo prove\` yet.`
    : failures.length
      ? `Write loop · ${written}: FAILED, ${failures.join("; ")}. Run \`${hint}\`.`
      : `Write loop · ${written}: passed, ${format}, ${check}, ${what} (ran ${ran}, reused ${reused}).`;
  mkdirSync(dirname(outcome), { recursive: true });
  writeFileSync(outcome, `${line.replace(/\s*\n\s*/g, " ")}\n`, "utf8");
}
