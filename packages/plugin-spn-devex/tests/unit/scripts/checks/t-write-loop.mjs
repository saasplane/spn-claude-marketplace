// `checks/write-loop.ts` — after the agent writes a source file, Prettier, `spnutils apps check` and the tests its key reaches
// (`spnutils repo prove --node <package> --tier unit`, then `--tier component` — the CLI takes one tier at a time — or `--suite <file>` for a test file written) run in the
// background, and the outcome comes back as one line (RULE.DEVEX.WORKSPACE.712, RULE.DEVEX.UTILS.542).
//
// Each case builds a throwaway TypeScript repository with a node in it and puts a stand-in `spnutils`
// first on the PATH. The stand-in logs the call it got, so a case sees what ran, where, and whether
// anything ran at all. The loop starts a detached worker, so a case waits for the outcome line.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const { planOfFile, testsOfFile, writeLoopNote } = await import("../../../../src/scripts/checks/write-loop.ts");
const WORKER = resolve(import.meta.dirname, "..", "..", "..", "..", "src", "scripts", "events", "written.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const BASE = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-write-loop-")));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
const write = (repo, files) => {
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), body, "utf8");
  }
};

// The stand-in `spnutils`: it logs `cwd|args`, then says what the case set.
const bin = join(BASE, "bin");
mkdirSync(bin, { recursive: true });
writeFileSync(join(bin, "spnutils"), [
  "#!/bin/sh",
  'echo "$PWD|$*" >> "$FAKE_LOG"',
  'if [ -n "$FAKE_STDERR" ]; then echo "$FAKE_STDERR" >&2; exit "${FAKE_EXIT:-1}"; fi',
  'cat "$FAKE_TABLE"',
  'exit "${FAKE_EXIT:-0}"',
  "",
].join("\n"), { mode: 0o755 });
process.env.PATH = `${bin}:${process.env.PATH}`;
process.env.SPN_WRITE_LOOP_HOME = join(BASE, "state");

const TABLE = [
  "· run prove-1 against origin/develop",
  "package      tier  result  ran  reused  time  note",
  "-----------  ----  ------  ---  ------  ----  ----",
  "pkg          unit  ran     1    0       0.4s",
  "",
].join("\n");

let counter = 0;
/** A TypeScript repository with a node holding a source file that has a test and one that has none. */
function repo(name, { stack = "TS" } = {}) {
  const top = join(BASE, name);
  mkdirSync(top, { recursive: true });
  execFileSync("git", ["-C", top, "init", "-q"]);
  write(top, {
    "spn.devex.repo.json": JSON.stringify({ type: "APPS", name: "R", config: { mtype: "APPS", stack } }),
    "pkg/spn.apps.kind.json": JSON.stringify({ kind: "SUPPORT_WEB", name: "Pkg", config: { mtype: "SUPPORT_WEB" } }),
    "pkg/package.json": JSON.stringify({ name: "pkg", private: true }),
    "pkg/src/app/tested.ts": "export const a = 1;\n",
    "pkg/src/app/untested.ts": "export const b = 1;\n",
    "pkg/src/ui/Card.tsx": "export const Card = 1;\n",
    "pkg/tests/unit/app/tested.spec.ts": "it('a', () => {});\n",
    "pkg/tests/component/ui/Card.spec.tsx": "it('c', () => {});\n",
    "pkg/README.md": "# pkg\n",
  });
  return top;
}
const payload = (top, file, extra = {}) => ({ tool_name: "Write", hook_event_name: "PostToolUse", cwd: top, session_id: `s${(counter += 1)}`, tool_input: { file_path: join(top, file) }, ...extra });
const logOf = (name) => { try { return readFileSync(join(BASE, `${name}.log`), "utf8").trim().split("\n"); } catch { return []; } };
const fake = (name, { table = TABLE, stderr = "", exit = 0 } = {}) => {
  writeFileSync(join(BASE, `${name}.txt`), table, "utf8");
  process.env.FAKE_TABLE = join(BASE, `${name}.txt`);
  process.env.FAKE_LOG = join(BASE, `${name}.log`);
  if (stderr) process.env.FAKE_STDERR = stderr; else delete process.env.FAKE_STDERR;
  process.env.FAKE_EXIT = String(exit);
};
/** Asks again until the loop has an outcome to say, up to ten seconds. */
async function outcome(top, session) {
  for (let at = 0; at < 100; at += 1) {
    const note = writeLoopNote({ tool_name: "Write", hook_event_name: "PostToolUse", cwd: top, session_id: session, tool_input: { file_path: join(top, "pkg/README.md") } }, WORKER);
    if (note) return note;
    await new Promise((done) => setTimeout(done, 100));
  }
  return null;
}

console.log("=== which tests a written file has");
{
  const top = repo("tests-of");
  const rel = (list) => list.map((path) => path.replace(`${top}/`, ""));
  ok("[MKT.HOOKS.95] a source file's test is the file that mirrors it under tests/unit", JSON.stringify(rel(testsOfFile(top, join(top, "pkg/src/app/tested.ts")))) === JSON.stringify(["pkg/tests/unit/app/tested.spec.ts"]), JSON.stringify(testsOfFile(top, join(top, "pkg/src/app/tested.ts"))));
  ok("[MKT.HOOKS.95] a component's test is the one that mirrors it under tests/component", JSON.stringify(rel(testsOfFile(top, join(top, "pkg/src/ui/Card.tsx")))) === JSON.stringify(["pkg/tests/component/ui/Card.spec.tsx"]));
  ok("[MKT.HOOKS.95] a test file written is its own test", JSON.stringify(rel(testsOfFile(top, join(top, "pkg/tests/unit/app/tested.spec.ts")))) === JSON.stringify(["pkg/tests/unit/app/tested.spec.ts"]));
  ok("[MKT.HOOKS.95] a source file with no mirror test, a document and a file outside a node have none",
    testsOfFile(top, join(top, "pkg/src/app/untested.ts")).length === 0 && testsOfFile(top, join(top, "pkg/README.md")).length === 0 && testsOfFile(top, join(top, "loose.ts")).length === 0);
  const other = repo("tests-of-other-stack", { stack: "PY" });
  ok("[MKT.HOOKS.95] a repository whose stack has no `repo prove` is left alone", testsOfFile(other, join(other, "pkg/src/app/tested.ts")).length === 0);
}

console.log("\n=== a written file is checked, and the tests its key reaches run, in the background, and report one line");
{
  const top = repo("with-tests");
  fake("with-tests");
  const first = payload(top, "pkg/src/app/tested.ts");
  const started = Date.now();
  const immediate = writeLoopNote(first, WORKER);
  ok("[MKT.HOOKS.95] the write is never blocked: the call returns at once, with nothing to say yet", immediate === null && Date.now() - started < 2000, String(immediate));
  const note = await outcome(top, first.session_id);
  ok("[MKT.HOOKS.96] the outcome comes back as one line naming the file and the result", typeof note === "string" && !note.includes("\n") && note.includes("pkg/src/app/tested.ts") && /passed/.test(note), String(note));
  const calls = logOf("with-tests");
  ok("[MKT.HOOKS.95] it asked `apps check` for the package and `repo prove --node <package> --tier unit` and `--tier component` (one tier each, as the CLI takes) for the tests whose key reaches the file, from the top",
    calls.length === 3 && calls.every((call) => realpathSync(call.split("|")[0]) === top) && calls[0].split("|")[1] === "apps check pkg" && calls[1].split("|")[1] === "repo prove --node pkg --tier unit" && calls[2].split("|")[1] === "repo prove --node pkg --tier component", JSON.stringify(calls));
  ok("[MKT.HOOKS.96] the line is said once", writeLoopNote({ tool_name: "Write", hook_event_name: "PostToolUse", cwd: top, session_id: first.session_id, tool_input: { file_path: join(top, "pkg/README.md") } }, WORKER) === null);

  const testFile = repo("test-file");
  fake("test-file");
  const call = payload(testFile, "pkg/tests/unit/app/tested.spec.ts");
  writeLoopNote(call, WORKER);
  const said = await outcome(testFile, call.session_id);
  const testCalls = logOf("test-file");
  ok("[MKT.HOOKS.95] a test file written is its own suite: `repo prove --suite <the file>`", typeof said === "string" && testCalls.length === 2 && testCalls[1].split("|")[1] === "repo prove --suite pkg/tests/unit/app/tested.spec.ts", JSON.stringify(testCalls));
}

console.log("\n=== a package that fails `apps check` is reported in the one line, and a spnutils with no `apps check` is not a failure");
{
  const top = repo("check-fails");
  fake("check-fails", { stderr: "error TS2322: Type 'string' is not assignable to type 'number'.", exit: 1 });
  const call = payload(top, "pkg/src/app/tested.ts");
  writeLoopNote(call, WORKER);
  const note = await outcome(top, call.session_id);
  ok("[MKT.HOOKS.96] a failed `apps check` is FAILED in the one line, naming the first line the tool said and the package it ran on",
    typeof note === "string" && !note.includes("\n") && /FAILED/.test(note) && note.includes("check (error TS2322: Type 'string' is not assignable to type 'number'.)") && note.includes("pkg/src/app/tested.ts"), String(note));
  ok("[MKT.HOOKS.96] the line names the command that proves the tests, so the failure is rerun by hand", typeof note === "string" && note.includes("spnutils repo prove --node pkg --tier unit and spnutils repo prove --node pkg --tier component"), String(note));
  ok("[MKT.HOOKS.95] the failed check was asked for the package, from the top", logOf("check-fails")[0]?.split("|")[1] === "apps check pkg", JSON.stringify(logOf("check-fails")));

  const old = repo("check-unknown");
  fake("check-unknown", { stderr: "unknown command `apps check`", exit: 1 });
  const older = payload(old, "pkg/src/app/tested.ts");
  writeLoopNote(older, WORKER);
  const quiet = await outcome(old, older.session_id);
  ok("[MKT.HOOKS.96] a spnutils that does not know `apps check` says the step was not run, and no failure", typeof quiet === "string" && !/FAILED/.test(quiet) && quiet.includes("check not run"), String(quiet));
}

console.log("\n=== a written file with a stale format says so, and a file that asks nothing is skipped without a word");
{
  const top = repo("format");
  fake("format");
  mkdirSync(join(top, "node_modules", ".bin"), { recursive: true });
  writeFileSync(join(top, "node_modules", ".bin", "prettier"), "#!/bin/sh\necho '[warn] needs format'\nexit 1\n", { mode: 0o755 });
  const call = payload(top, "pkg/src/app/tested.ts");
  writeLoopNote(call, WORKER);
  const note = await outcome(top, call.session_id);
  ok("[MKT.HOOKS.96] a file Prettier would change is reported in the one line, naming the command that fixes it", typeof note === "string" && /FAILED/.test(note) && note.includes("pnpm exec prettier --write pkg/src/app/tested.ts") && !note.includes("\n"), String(note));

  const none = repo("no-plan");
  fake("no-plan");
  const readme = payload(none, "pkg/README.md");
  const first = writeLoopNote(readme, WORKER);
  await new Promise((done) => setTimeout(done, 600));
  ok("[MKT.HOOKS.95] a document starts nothing and says nothing", first === null && logOf("no-plan").length === 0);
  ok("[MKT.HOOKS.95] a source file outside any node asks nothing", planOfFile(none, join(none, "loose.ts")) === null);
  ok("[MKT.HOOKS.95] a source file of a node asks for the node's tests by package name", JSON.stringify(planOfFile(none, join(none, "pkg/src/app/untested.ts"))) === JSON.stringify({ folder: "pkg", name: "pkg", mode: "node", tests: [] }));
  const edit = writeLoopNote({ ...payload(none, "pkg/src/app/tested.ts"), tool_name: "Bash", tool_input: { command: "ls" } }, WORKER);
  await new Promise((done) => setTimeout(done, 400));
  ok("[MKT.HOOKS.95] a call that writes no file starts nothing", edit === null && logOf("no-plan").length === 0);
}

console.log("\n=== a failing or missing prove says so, in one line");
{
  const top = repo("failing");
  fake("failing", { table: TABLE.replace("ran     1", "failed  1"), exit: 1 });
  const call = payload(top, "pkg/src/app/tested.ts");
  writeLoopNote(call, WORKER);
  const note = await outcome(top, call.session_id);
  ok("[MKT.HOOKS.96] a run that fails reads as failed, in one line", typeof note === "string" && !note.includes("\n") && /FAILED/.test(note), String(note));

  const old = repo("old-spnutils");
  fake("old-spnutils", { stderr: "error: unknown command 'prove'", exit: 1 });
  const oldCall = payload(old, "pkg/src/app/tested.ts");
  writeLoopNote(oldCall, WORKER);
  const oldNote = await outcome(old, oldCall.session_id);
  ok("[MKT.HOOKS.96] an installed spnutils with no `repo prove` is said so, and is no failure", typeof oldNote === "string" && oldNote.includes("no `repo prove` yet") && !/FAILED/.test(oldNote), String(oldNote));
}

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
