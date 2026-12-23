// RESTATES: spn-foundation RULE.DEVEX.WORKSPACE.712 and RULE.DEVEX.UTILS.542 — while work is under way the agent runs the files of what it touched, and `spnutils repo prove` is the command that runs them.
//
// The write loop. After the agent writes a source file, the tests of that file run through
// `spnutils repo prove --suite <test file>`, in the background, and the outcome comes back as one line on a later call.
//
// **IT NEVER BLOCKS A WRITE.** The call that writes returns at once: it starts a detached worker and says nothing.
// The worker runs the proving and leaves one line in a small folder beside the session; the next write's call picks
// the line up and says it, once. A write that has no tests starts nothing and says nothing.
//
// **WHICH TESTS A FILE HAS** is the mirror rule (`02-shape.md` § Tests mirror the source): a test for a file sits at that
// file's own path under `tests/<tier>/`, named `<name>.spec.<ext>`. A test file that is written is its own test. Only the
// tiers that need nothing running are looped (unit and component), and only in a repository whose stack has `repo prove`
// (`TS`). The loop proves nothing itself: it asks the one command, and the verdicts it keeps are that command's.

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
  if (!node || node.manifest !== "spkind.json") return [];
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
      const tests = root ? testsOfFile(root, file) : [];
      if (root && tests.length) {
        const folder = outcomesOf(session);
        mkdirSync(folder, { recursive: true });
        const id = `${Date.now()}-${process.pid}-${Math.random().toString(36).slice(2, 6)}`;
        const child = spawn(process.execPath, [worker, "--work", join(folder, `${id}.line`), root, relative(root, file), ...tests.map((one) => relative(root, one))],
          { cwd: root, detached: true, stdio: "ignore" });
        child.unref();
      }
    } catch { /* a loop that cannot start says nothing and never blocks the write */ }
  }
  return said.length ? said.join("\n") : null;
}

/**
 * The worker: runs `spnutils repo prove --suite <test file>` for each test file in turn, from the repository's top, and
 * leaves one line. A `spnutils` with no `repo prove` is not a failure of the code: the line says the loop could not run.
 */
export function work(outcome: string, top: string, written: string, tests: string[]): void {
  let ran = 0, reused = 0, first = "";
  let unavailable = false, failed = false;
  for (const test of tests) {
    const result = spawnSync("spnutils", ["repo", "prove", "--suite", test], { cwd: top, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const said = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
    if ((result.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT" || (result.status !== 0 && /unknown command/i.test(said))) { unavailable = true; break; }
    for (const row of readPlanRows(result.stdout ?? "") ?? []) { ran += row.ran; reused += row.reused; }
    if (result.status !== 0) {
      failed = true;
      first ||= said.split("\n").map((line) => line.trim()).find((line) => line && !line.startsWith("·") && !/^package\s/.test(line) && !/^-+\s/.test(line)) ?? `exit ${result.status}`;
    }
  }
  const files = `${tests.length} test ${tests.length === 1 ? "file" : "files"}`;
  const line = unavailable
    ? `Write loop · ${written}: not run, this spnutils has no \`repo prove\` yet.`
    : failed
      ? `Write loop · ${written}: FAILED, ${files} (${first}). Run \`spnutils repo prove --suite ${tests[0]}\`.`
      : `Write loop · ${written}: passed, ${files} (ran ${ran}, reused ${reused}).`;
  mkdirSync(dirname(outcome), { recursive: true });
  writeFileSync(outcome, `${line}\n`, "utf8");
}
