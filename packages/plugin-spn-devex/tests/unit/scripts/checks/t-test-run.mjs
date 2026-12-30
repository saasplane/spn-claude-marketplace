// `checks/test-run.ts` — a write under a repository's `src` or `tests` waits while a test run for that
// repository is going (the book's RULE.DEVEX.WORKSPACE.207).
//
// The guard knows a run only by its start file, `.spndevex/.debug/sessions/<id>/pending/<tool_use_id>.json`,
// which `lib/bash-timing.ts` writes before a timed command and removes after it. The file holds, for each
// program the filter matched, its repository, its call (program, group, action; no arguments) and `suite`,
// true where the command is a test run. Each case writes a
// start file into a temporary workspace and calls the check's own function. The suites run with
// recording off, so the check reads `pending/` by path and never asks whether recording is on.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../helpers/fixture.mjs";

const { RUN_BOUND_MS, applies, checkTestRun, isTestCommand, isWholeSuite, runNameOfCommand, testRuns } = await import("../../../../src/scripts/checks/test-run.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const NOW = Date.parse("2026-10-01T12:00:00Z");
const reading = (script, group, action, args, repo = "spn-x") => ({ script, group, subgroup: null, action, args, repo });
const APPS_TEST = reading("spnutils", "apps", "test", "contract r1 api");

/** A workspace holding one start file, written `ageMs` before NOW. */
function withRun(name, found, ageMs = 120_000, files = {}) {
  const root = workspace(name, { "spn-x/README.md": "x\n", "spn-y/README.md": "y\n", ...files });
  const pending = join(root, ".spndevex", ".debug", "sessions", "s-run", "pending");
  mkdirSync(pending, { recursive: true });
  const started = found.map((one) => ({ repo: one.repo, call: { program: one.script, group: one.group, action: one.action }, suite: isTestCommand(one) }));
  writeFileSync(join(pending, "toolu_run.json"), JSON.stringify({ at: NOW - ageMs, background: false, found: started }), "utf8");
  return root;
}
const edit = (root, path) => ({ tool_name: "Edit", cwd: root, tool_input: { file_path: join(root, path), old_string: "a", new_string: "b" } });
const verdictOf = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");

console.log("=== a source edit waits while a test run for that repository is going");
{
  const root = withRun("test-run-bad", [APPS_TEST]);
  const refused = checkTestRun(edit(root, "spn-x/apps/api/src/a.ts"), NOW);
  ok("[MKT.HOOKS.31] an Edit under src is refused while `spnutils apps test` runs for that repository",
    verdictOf(refused) === "deny", JSON.stringify(refused));
  ok("[MKT.HOOKS.31] the refusal names the run by its call, program group and action, and never its arguments", (refused?.deny ?? "").includes("spnutils apps test") && !(refused?.deny ?? "").includes("contract r1 api"), refused?.deny);
  ok("[MKT.HOOKS.31] and how long ago it started", (refused?.deny ?? "").includes("2 min ago"), refused?.deny);
  ok("[MKT.HOOKS.31] and the repository", (refused?.deny ?? "").includes("`spn-x`"), refused?.deny);
  ok("[MKT.HOOKS.31] and the start file it knows the run by, with the age at which one stops counting",
    (refused?.deny ?? "").includes(".spndevex/.debug/sessions/s-run/pending/toolu_run.json") && (refused?.deny ?? "").includes("10 minutes"), refused?.deny);
  ok("[MKT.HOOKS.31] an Edit under tests is refused too",
    verdictOf(checkTestRun(edit(root, "spn-x/apps/api/tests/unit/a.spec.ts"), NOW)) === "deny");
  ok("[MKT.HOOKS.31] a Write of a new file under src is refused",
    verdictOf(checkTestRun({ tool_name: "Write", cwd: root, tool_input: { file_path: join(root, "spn-x/packages/p/src/new.ts"), content: "x" } }, NOW)) === "deny");
  ok("[MKT.HOOKS.31] a path given from the call's own folder is read from that folder",
    verdictOf(checkTestRun({ tool_name: "Edit", cwd: join(root, "spn-x"), tool_input: { file_path: "apps/api/src/a.ts", old_string: "a", new_string: "b" } }, NOW)) === "deny");
  ok("[MKT.HOOKS.31] a Bash command is judged by the paths it writes",
    verdictOf(checkTestRun({ tool_name: "Bash", cwd: root, tool_input: { command: "sed -i '' 's/a/b/' spn-x/apps/api/src/a.ts" } }, NOW)) === "deny");
  ok("[MKT.HOOKS.31] and so is a redirect into src",
    verdictOf(checkTestRun({ tool_name: "Bash", cwd: root, tool_input: { command: "echo x > spn-x/apps/api/src/a.ts" } }, NOW)) === "deny");
}

console.log("\n=== what the guard leaves alone");
{
  const root = withRun("test-run-untouched", [APPS_TEST]);
  ok("[MKT.HOOKS.32] an edit of a document in the same repository gets no verdict",
    checkTestRun(edit(root, "spn-x/docs/a.md"), NOW) === null);
  ok("[MKT.HOOKS.32] an edit under src in another repository gets no verdict",
    checkTestRun(edit(root, "spn-y/src/a.ts"), NOW) === null);
  ok("[MKT.HOOKS.32] a file whose name only holds the word is not under src",
    checkTestRun(edit(root, "spn-x/docs/src-layout.md"), NOW) === null);
  ok("[MKT.HOOKS.32] a Bash command that writes nothing gets no verdict",
    checkTestRun({ tool_name: "Bash", cwd: root, tool_input: { command: "cat spn-x/apps/api/src/a.ts" } }, NOW) === null);
  ok("[MKT.HOOKS.32] a Bash command that writes a document gets no verdict",
    checkTestRun({ tool_name: "Bash", cwd: root, tool_input: { command: "echo x > spn-x/docs/a.md" } }, NOW) === null);

  const git = withRun("test-run-git", [reading("git", null, "status", null)]);
  ok("[MKT.HOOKS.32] a start file for `git status` in that repository is not a test run",
    checkTestRun(edit(git, "spn-x/apps/api/src/a.ts"), NOW) === null);

  const stale = withRun("test-run-stale", [APPS_TEST], RUN_BOUND_MS + 1_000);
  ok("[MKT.HOOKS.32] a start file older than 600,000 ms is not read as a run",
    RUN_BOUND_MS === 600_000 && checkTestRun(edit(stale, "spn-x/apps/api/src/a.ts"), NOW) === null);
  const fresh = withRun("test-run-inside-bound", [APPS_TEST], RUN_BOUND_MS - 1_000);
  ok("[MKT.HOOKS.31] known-bad: the same start file just inside the bound still refuses",
    verdictOf(checkTestRun(edit(fresh, "spn-x/apps/api/src/a.ts"), NOW)) === "deny");

  const none = workspace("test-run-no-pending", { "spn-x/README.md": "x\n" });
  ok("[MKT.HOOKS.32] with no pending/ folder at all there is no verdict",
    checkTestRun(edit(none, "spn-x/apps/api/src/a.ts"), NOW) === null);

  const broken = withRun("test-run-unreadable", [APPS_TEST]);
  writeFileSync(join(broken, ".spndevex", ".debug", "sessions", "s-run", "pending", "toolu_run.json"), "{ not json", "utf8");
  ok("[MKT.HOOKS.32] a start file that cannot be read is not a run, and nothing throws",
    checkTestRun(edit(broken, "spn-x/apps/api/src/a.ts"), NOW) === null);
  ok("[MKT.HOOKS.32] a payload with no path and no command gets no verdict", checkTestRun({ cwd: root }, NOW) === null);
}

console.log("\n=== which commands are a test run, and which repository each is for");
{
  for (const [what, found, expected] of [
    ["`spnutils apps test`", reading("spnutils", "apps", "test", "unit api"), true],
    ["`spnutils infra test`", reading("spnutils", "infra", "test", "dmo"), true],
    ["`nx test <project>`", reading("nx", null, "test", "api"), true],
    ["`nx run-many -t test`", reading("nx", null, "run-many", "-t test"), true],
    ["`nx run-many --target=test`", reading("nx", null, "run-many", "--target=test --all"), true],
    ["`nx run-many -t lint,test`", reading("nx", null, "run-many", "-t lint,test"), true],
    ["`nx run-many -t lint`", reading("nx", null, "run-many", "-t lint"), false],
    ["`nx build`", reading("nx", null, "build", "api"), false],
    ["`spnutils apps check`", reading("spnutils", "apps", "check", "api"), false],
    ["`spnutils repo agent-sync`", reading("spnutils", "repo", "agent-sync", null), false],
    ["`git status`", reading("git", null, "status", null), false],
    ["`spnutils repo prove`", reading("spnutils", "repo", "prove", null), true],
    ["`spnutils repo prove --node <package> --tier unit`", reading("spnutils", "repo", "prove", "--node api --tier unit"), true],
    ["`spnutils repo prove --cold`", reading("spnutils", "repo", "prove", "--cold"), true],
    ["`spnutils repo prove --plan`, which runs nothing", reading("spnutils", "repo", "prove", "--plan"), false],
    ["`spnutils repo prove show <commit>`, which only reads", reading("spnutils", "repo", "prove", "show abc123"), false],
    ["`spnutils repo prove push`, which pushes notes", reading("spnutils", "repo", "prove", "push"), false],
    ["`spnutils repo prove seed --from <run>`, which runs no file", reading("spnutils", "repo", "prove", "seed --from release-1"), false],
  ]) ok(`[MKT.HOOKS.${expected ? "31" : "32"}] ${what} ${expected ? "is" : "is not"} a test command`, isTestCommand(found) === expected);

  ok("[MKT.HOOKS.31] `spnutils repo prove` is never a whole suite, since it runs only the files that lack a verdict", !isWholeSuite(reading("spnutils", "repo", "prove", null)) && isWholeSuite(reading("spnutils", "apps", "test", "unit r1")));

  const two = withRun("test-run-two", [reading("git", null, "status", null, "spn-y"), reading("nx", null, "test", "api", "spn-y")]);
  const runs = testRuns(two, NOW);
  ok("[MKT.HOOKS.31] a compound command is read for the test command inside it, with its repository",
    runs.length === 1 && runs[0].repo === "spn-y" && runs[0].command === "nx test", JSON.stringify(runs));
  ok("[MKT.HOOKS.31] so an edit in that repository is refused", verdictOf(checkTestRun(edit(two, "spn-y/src/a.ts"), NOW)) === "deny");
  ok("[MKT.HOOKS.32] and one in the other repository is not", checkTestRun(edit(two, "spn-x/apps/api/src/a.ts"), NOW) === null);

  ok("[MKT.HOOKS.32] the dispatcher's fast path: a path outside src and tests does not apply", applies("/w/spn-x/docs/a.md", "") === false);
  ok("[MKT.HOOKS.31] a path under src applies, and so does a command that names src or tests",
    applies("/w/spn-x/apps/api/src/a.ts", "") && applies("", "echo x > apps/api/src/a.ts") && applies("", "cd tests && touch a"));
  ok("[MKT.HOOKS.32] a command that names neither folder does not apply", applies("", "git status --short") === false && applies("", "ls srcs testsuite") === false);
}

console.log("\n=== the start file's suite flag, and the call it names");
{
  // The check trusts the flag the start file was written with; it does not judge the words again.
  const flagged = (name, suite, repo = "spn-x") => {
    const root = workspace(name, { "spn-x/README.md": "x\n", "spn-y/README.md": "y\n" });
    const pending = join(root, ".spndevex", ".debug", "sessions", "s-flag", "pending");
    mkdirSync(pending, { recursive: true });
    writeFileSync(join(pending, "toolu_flag.json"), JSON.stringify({ at: NOW - 60_000, background: false,
      found: [{ repo, call: { program: "spnutils", group: "apps", action: "test" }, suite }] }), "utf8");
    return root;
  };
  const yes = flagged("test-run-flag-true", true);
  const runs = testRuns(yes, NOW);
  ok("[MKT.SCRIPTS.330] a reading with suite true is a run, named by its call and its repository",
    runs.length === 1 && runs[0].repo === "spn-x" && runs[0].command === "spnutils apps test", JSON.stringify(runs));
  ok("[MKT.SCRIPTS.330] and an edit under its repository's src is refused", verdictOf(checkTestRun(edit(yes, "spn-x/apps/api/src/a.ts"), NOW)) === "deny");
  const no = flagged("test-run-flag-false", false);
  ok("[MKT.SCRIPTS.330] a reading with suite false is no run, though its call is named like one",
    testRuns(no, NOW).length === 0 && checkTestRun(edit(no, "spn-x/apps/api/src/a.ts"), NOW) === null);
  const old = workspace("test-run-old-shape", { "spn-x/README.md": "x\n" });
  const pending = join(old, ".spndevex", ".debug", "sessions", "s-old", "pending");
  mkdirSync(pending, { recursive: true });
  writeFileSync(join(pending, "toolu_old.json"), JSON.stringify({ at: NOW - 60_000, background: false,
    found: [{ script: "spnutils", group: "apps", subgroup: null, action: "test", args: "unit api", repo: "spn-x" }] }), "utf8");
  ok("[MKT.SCRIPTS.330] a reading in the old shape, with no call and no flag, is not read as a run",
    testRuns(old, NOW).length === 0);
}

console.log("\n=== a whole suite runs only while a baseline or full run of the go is running");
{
  // A go plan in the lead arc's folder, `go.json`, holding one full run of `spn-x` at `state`.
  const OPEN = ".spndevex/workstreams/open/036-probe";
  const goFiles = (state) => ({
    [`${OPEN}/arcs/N004/state.json`]: `${JSON.stringify({ schemaVersion: 2, arc: "N004", subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows: [] })}\n`,
    [`${OPEN}/arcs/N004/go.json`]: `${JSON.stringify({ schemaVersion: 1, lead: "N004", scope: ["N004"], writtenAt: "2026-10-31T09:00+05:30", parts: [
      { id: "full-spn-x", repo: "spn-x", work: "TEST", entries: [], tests: [], minutes: null, measuredFrom: null, waitsOn: [], model: "sonnet", signature: "", state },
    ] })}\n`,
  });
  const at = (name, files = {}) => workspace(name, { "spn-x/README.md": "x\n", "spn-y/README.md": "y\n", ...files });
  const bash = (root, command, dir = "spn-x") => ({ tool_name: "Bash", cwd: join(root, dir), tool_input: { command } });
  const WHOLE = [
    ["the repository's own runner", "node packages/plugin-spn-devex/tests/run.mjs"],
    ["the repository's runner of every package", "node scripts/test-all.mjs"],
    ["`nx run-many -t test`", "npx nx run-many -t test"],
    ["`spnutils apps test` with no selection", "spnutils apps test unit r1 api"],
    ["`spnutils infra test` with no selection", "spnutils infra test r1"],
  ];

  const none = at("test-run-whole-no-go");
  for (const [what, command] of WHOLE)
    ok(`[MKT.HOOKS.122] a whole suite by ${what} is refused while no full run is running`,
      verdictOf(checkTestRun(bash(none, command), NOW)) === "deny", JSON.stringify(checkTestRun(bash(none, command), NOW)));
  const told = checkTestRun(bash(none, "node packages/plugin-spn-devex/tests/run.mjs"), NOW)?.deny ?? "";
  ok("[MKT.HOOKS.122] the refusal quotes the command, and names the part's own files and `workstream go start`",
    told.includes("`node packages/plugin-spn-devex/tests/run.mjs` runs the whole suite") && told.includes("own test files") && told.includes("workstream go start"), told);
  ok("[MKT.HOOKS.122] a compound command is read for the whole suite inside it",
    verdictOf(checkTestRun(bash(none, `cd ${join(none, "spn-x")} && node packages/plugin-spn-devex/tests/run.mjs unit`, "."), NOW)) === "deny");
  ok("[MKT.HOOKS.122] the dispatcher's fast path: a command naming a runner applies",
    applies("", "npx nx run-many -t test") && applies("", "spnutils apps test unit r1 api") && applies("", "node scripts/test-all.mjs"));

  for (const [what, command] of [
    ["one suite file, run directly", "node packages/plugin-spn-devex/tests/unit/scripts/checks/t-test-run.mjs"],
    ["`spnutils apps test` with a selection after `--`", "spnutils apps test unit r1 api -- tests/unit/a.test.ts"],
    ["`nx test` of one project", "npx nx test api"],
    ["a command that runs no tests", "git status --short"],
  ]) ok(`[MKT.HOOKS.123] ${what} passes while no full run is running`, checkTestRun(bash(none, command), NOW) === null);

  const ready = at("test-run-whole-ready", goFiles("ready"));
  for (const [what, command] of [WHOLE[0], WHOLE[2]])
    ok(`[MKT.HOOKS.301] a whole suite by ${what} is refused while the go's full run is only ready`,
      verdictOf(checkTestRun(bash(ready, command), NOW)) === "deny");
  const named = checkTestRun(bash(ready, "node packages/plugin-spn-devex/tests/run.mjs"), NOW)?.deny ?? "";
  ok("[MKT.HOOKS.301] the refusal names the go and the part that starts the full run",
    named.includes("no full run of 036's go is running") && named.includes("`workstream go start 036/N004 full-spn-x`"), named);
  ok("[MKT.HOOKS.301] [RULE.DEVEX.WORKSPACE.777] before the developer's last review the refusal names the phase and the go finish that opens the next",
    named.includes("036/N004 is in build and iterate") && named.includes("`workstream go finish 036/N004 --words \"…\"`"), named);

  const running = at("test-run-whole-running", goFiles("running"));
  for (const [what, command] of WHOLE)
    ok(`[MKT.HOOKS.123] a whole suite by ${what} passes while the go's full run is running`,
      checkTestRun(bash(running, command), NOW) === null);
  ok("[MKT.HOOKS.301] a full run of another repository does not count for this one",
    verdictOf(checkTestRun(bash(running, "node scripts/test-all.mjs", "spn-y"), NOW)) === "deny");
  ok("[MKT.HOOKS.31] a repository's own runner is a test command, so the edits wait while it runs",
    isTestCommand(reading("run.mjs", null, null, null)) && isTestCommand(reading("test-all.mjs", null, null, null)));

  // A commit made after the full run landed still owes the push check a stamped run of that commit (036 N010, Q12 A).
  const landed = at("test-run-whole-landed", goFiles("landed"));
  for (const [what, command] of [WHOLE[3], WHOLE[4]])
    ok(`[MKT.HOOKS.320] a stamped whole run by ${what} passes once the repository's full run has landed`,
      checkTestRun(bash(landed, command), NOW) === null, JSON.stringify(checkTestRun(bash(landed, command), NOW)));
  for (const [what, command] of [WHOLE[0], WHOLE[2]])
    ok(`[MKT.HOOKS.320] and a whole suite by ${what}, which leaves no stamp, is still refused`,
      verdictOf(checkTestRun(bash(landed, command), NOW)) === "deny");
  ok("[MKT.HOOKS.320] a full run landed in another repository does not count for this one",
    verdictOf(checkTestRun(bash(landed, "spnutils apps test unit r1 api", "spn-y"), NOW)) === "deny");
  ok("[MKT.HOOKS.320] a test command's help runs nothing, so it passes with no full run",
    checkTestRun(bash(none, "spnutils apps test --help"), NOW) === null && checkTestRun(bash(none, "spnutils apps test -h"), NOW) === null);

  // The proof run after the releases: a go plan holding the repository's landed full run, its release at `release`, and its proof at `proof`.
  const proofFiles = (release, proof) => {
    const part = (id, work, state) => ({ id, repo: "spn-x", work, entries: [], tests: [], minutes: null, measuredFrom: null, waitsOn: [], model: "none", signature: "", state });
    return {
      [`${OPEN}/arcs/N004/state.json`]: `${JSON.stringify({ schemaVersion: 2, arc: "N004", subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows: [] })}\n`,
      [`${OPEN}/arcs/N004/go.json`]: `${JSON.stringify({ schemaVersion: 1, lead: "N004", scope: ["N004"], writtenAt: "2026-10-31T09:00+05:30", parts: [
        part("full-spn-x", "TEST", "landed"), part("release-spn-x", "RELEASE", release), part("proof-spn-x", "TEST", proof),
      ] })}\n`,
    };
  };
  const proving = at("test-run-whole-proof-running", proofFiles("landed", "running"));
  for (const [what, command] of WHOLE)
    ok(`[MKT.HOOKS.301] a whole suite by ${what} passes while the go's proof run is running`,
      checkTestRun(bash(proving, command), NOW) === null, JSON.stringify(checkTestRun(bash(proving, command), NOW)));
  ok("[MKT.HOOKS.301] a proof run of another repository does not count for this one",
    verdictOf(checkTestRun(bash(proving, "node scripts/test-all.mjs", "spn-y"), NOW)) === "deny");
  const proved = at("test-run-whole-proof-landed", proofFiles("landed", "landed"));
  for (const [what, command] of [WHOLE[0], WHOLE[2]])
    ok(`[MKT.HOOKS.301] a whole suite by ${what} is refused once the proof run has landed`,
      verdictOf(checkTestRun(bash(proved, command), NOW)) === "deny");
  const owing = at("test-run-whole-proof-ready", proofFiles("landed", "ready"));
  const owed = checkTestRun(bash(owing, "node scripts/test-all.mjs"), NOW)?.deny ?? "";
  ok("[MKT.HOOKS.301] once the releases have landed the refusal names the proof part to start",
    owed.includes("no proof run of 036's go is running") && owed.includes("`workstream go start 036/N004 proof-spn-x`"), owed);
  const waiting = at("test-run-whole-proof-waiting", proofFiles("ready", "waiting"));
  const early = checkTestRun(bash(waiting, "node scripts/test-all.mjs"), NOW)?.deny ?? "";
  ok("[MKT.HOOKS.301] before the releases have landed it still names the full run, not the proof",
    !early.includes("proof-spn-x"), early);
}

console.log("\n=== a whole suite in a lane's worktree is read by its checkout's remote, not by its folder name (RULE.DEVEX.WORKSPACE.207)");
{
  const OPEN = ".spndevex/workstreams/open/036-probe";
  const part = (id, state) => ({ id, repo: "spn-x", work: "TEST", entries: [], tests: [], minutes: null, measuredFrom: null, waitsOn: [], model: "sonnet", signature: "", state });
  const goOf = (...parts) => ({
    [`${OPEN}/arcs/N004/state.json`]: `${JSON.stringify({ schemaVersion: 2, arc: "N004", subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows: [] })}\n`,
    [`${OPEN}/arcs/N004/go.json`]: `${JSON.stringify({ schemaVersion: 1, lead: "N004", scope: ["N004"], writtenAt: "2026-10-31T09:00+05:30", parts })}\n`,
  });
  // A worktree of `spn-x` named `spn-x-proof`, a checkout whose origin names `spn-x`.
  const lane = (name, parts, remote = "git@github.com:saasplane/spn-x.git") => {
    const root = workspace(name, { "spn-x/README.md": "x\n", "spn-x/spn.devex.repo.json": "{}\n", "spn-y/README.md": "y\n", "spn-y/spn.devex.repo.json": "{}\n", ".worktrees/036-probe/spn-x-proof/spn.devex.repo.json": "{}\n", ...goOf(...parts) });
    const dir = join(root, ".worktrees", "036-probe", "spn-x-proof");
    execFileSync("git", ["init", "-q", dir]);
    execFileSync("git", ["-C", dir, "remote", "add", "origin", remote]);
    return { root, cwd: dir };
  };
  const run = ({ cwd }, command) => ({ tool_name: "Bash", cwd, tool_input: { command } });

  const proving = lane("test-run-lane-proof", [part("proof-spn-x", "running")]);
  ok("[MKT.HOOKS.123] a whole suite in a worktree passes while the go's proof part for the repository runs",
    checkTestRun(run(proving, "spnutils infra test r1"), NOW) === null, JSON.stringify(checkTestRun(run(proving, "spnutils infra test r1"), NOW)));
  const ready = lane("test-run-lane-ready", [part("full-spn-x", "ready"), part("proof-spn-x", "waiting")]);
  const told = checkTestRun(run(ready, "node scripts/test-all.mjs"), NOW)?.deny ?? "";
  ok("[MKT.HOOKS.301] the repository is the checkout's remote name, so the refusal offers a part that exists, never the folder's name",
    told.includes("`workstream go start 036/N004 proof-spn-x`") && !told.includes("spn-x-proof\"") && !told.includes("full-spn-x-proof"), told);
  const named = lane("test-run-lane-cd", [part("full-spn-x", "running")]);
  const fromRoot = { tool_name: "Bash", cwd: named.root, tool_input: { command: `cd ${named.cwd} && node scripts/test-all.mjs r1` } };
  ok("[MKT.HOOKS.301] a whole suite started by `cd` into a suffixed worktree is judged as the checkout's repository, and passes while its full run runs",
    checkTestRun(fromRoot, NOW) === null, JSON.stringify(checkTestRun(fromRoot, NOW)));
  const other = lane("test-run-lane-other", [part("proof-spn-x", "running")], "git@github.com:saasplane/spn-y.git");
  ok("[MKT.HOOKS.301] a checkout whose remote names another repository is judged as that one, and refused",
    verdictOf(checkTestRun(run(other, "node scripts/test-all.mjs"), NOW)) === "deny");
}

console.log("\n=== a stamped spnutils run is admitted at every point of a go that holds a suite part (RULE.DEVEX.WORKSPACE.281)");
{
  const OPEN = ".spndevex/workstreams/open/036-probe";
  // A go plan holding the given [id, work, state] parts, all of `spn-x`.
  const goOf = (parts) => ({
    [`${OPEN}/arcs/N004/state.json`]: `${JSON.stringify({ schemaVersion: 2, arc: "N004", subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows: [] })}\n`,
    [`${OPEN}/arcs/N004/go.json`]: `${JSON.stringify({ schemaVersion: 1, lead: "N004", scope: ["N004"], writtenAt: "2026-10-31T09:00+05:30", parts: parts.map(([id, work, state]) =>
      ({ id, repo: "spn-x", work, entries: [], tests: [], minutes: null, measuredFrom: null, waitsOn: [], model: "sonnet", signature: "", state })) })}\n`,
  });
  const at = (name, files = {}) => workspace(name, { "spn-x/README.md": "x\n", "spn-y/README.md": "y\n", ...files });
  const bash = (root, command, dir = "spn-x") => ({ tool_name: "Bash", cwd: join(root, dir), tool_input: { command } });
  const STAMPED = "spnutils apps test unit commit-unit api";
  const NX = "npx nx run-many -t test";

  for (const state of ["ready", "running", "landed"]) {
    const root = at(`test-run-stamped-${state}`, goOf([["full-spn-x", "TEST", state]]));
    ok(`[MKT.HOOKS.506] a stamped \`spnutils apps test unit commit-unit <node>\` passes while the go's suite part is ${state}`,
      checkTestRun(bash(root, STAMPED), NOW) === null, JSON.stringify(checkTestRun(bash(root, STAMPED), NOW)));
  }
  const mixed = at("test-run-stamped-mixed", goOf([["baseline-spn-x", "TEST", "landed"], ["full-spn-x", "TEST", "ready"]]));
  ok("[MKT.HOOKS.506] and with a landed baseline beside a ready full run alike", checkTestRun(bash(mixed, STAMPED), NOW) === null);

  const none = at("test-run-stamped-no-go");
  ok("[MKT.HOOKS.506] the same command with no go is refused", verdictOf(checkTestRun(bash(none, STAMPED), NOW)) === "deny");

  const idle = at("test-run-stamped-idle", goOf([["baseline-spn-x", "TEST", "landed"], ["full-spn-x", "TEST", "ready"]]));
  ok("[MKT.HOOKS.506] an `nx run-many` is refused while no suite part runs, though the stamped run passes", verdictOf(checkTestRun(bash(idle, NX), NOW)) === "deny");
  const running = at("test-run-stamped-nx-running", goOf([["full-spn-x", "TEST", "running"]]));
  ok("[MKT.HOOKS.506] and the `nx run-many` is allowed while a suite part runs", checkTestRun(bash(running, NX), NOW) === null);

  const dropped = at("test-run-stamped-dropped", goOf([["baseline-spn-x", "TEST", "dropped"], ["full-spn-x", "TEST", "dropped"]]));
  ok("[MKT.HOOKS.506] a repository whose suite parts are all dropped is never admitted", verdictOf(checkTestRun(bash(dropped, STAMPED), NOW)) === "deny");
  ok("[MKT.HOOKS.506] a suite part of another repository does not admit this one", verdictOf(checkTestRun(bash(running, STAMPED, "spn-y"), NOW)) === "deny");
}

console.log("\n=== an after-close batch after a close runs its whole suite under after-close-<NNN>-<n> (RULE.DEVEX.WORKSPACE.496)");
{
  const suggestions = (...states) => `${states.map((state, at) => JSON.stringify({ id: `s${at + 1}`, title: `t${at + 1}`, state, preview: null, words: null })).join("\n")}\n`;
  const at = (name, files) => workspace(name, { "spn-x/README.md": "x\n", ...files });
  const bash = (root, command) => ({ tool_name: "Bash", cwd: join(root, "spn-x"), tool_input: { command } });
  const closedWith = (name, ...states) => at(name, { ".spndevex/workstreams/closed/036-probe/suggestions.jsonl": suggestions(...states) });
  const ALL = [["`spnutils apps test`", (run) => `spnutils apps test unit ${run} api`], ["`node scripts/test-all.mjs`", (run) => `node scripts/test-all.mjs ${run}`]];

  const decided = closedWith("after-close-ok", "decided", "raised");
  for (const [what, command] of ALL)
    ok(`[MKT.HOOKS.437] green: a whole suite by ${what} under after-close-036-1 passes while 036 is closed and holds a decided suggestion`,
      checkTestRun(bash(decided, command("after-close-036-1")), NOW) === null, JSON.stringify(checkTestRun(bash(decided, command("after-close-036-1")), NOW)));
  const open = at("after-close-open", { ".spndevex/workstreams/open/036-probe/suggestions.jsonl": suggestions("decided") });
  const none = closedWith("after-close-none", "raised", "parked", "dropped");
  for (const [what, command] of ALL) {
    ok(`[MKT.HOOKS.437] red: the same name for an open workstream is refused (${what})`, verdictOf(checkTestRun(bash(open, command("after-close-036-1")), NOW)) === "deny");
    ok(`[MKT.HOOKS.437] red: and for a closed workstream with no decided suggestion (${what})`, verdictOf(checkTestRun(bash(none, command("after-close-036-1")), NOW)) === "deny");
    for (const odd of ["after-close-36-1", "after-close-036", "after-close-036-1-x", "followup-036-1", "run-036-1", "After-close-036-1"])
      ok(`[MKT.HOOKS.437] red: a name of another shape, ${odd}, is refused (${what})`, verdictOf(checkTestRun(bash(decided, command(odd)), NOW)) === "deny");
  }
  ok("[MKT.HOOKS.437] red: a closed workstream of another number is refused", verdictOf(checkTestRun(bash(decided, "spnutils apps test unit after-close-037-1 api"), NOW)) === "deny");
  ok("[MKT.HOOKS.437] the run name is the first plain word after the command's own", runNameOfCommand(reading("spnutils", "apps", "test", "unit after-close-036-2 api")) === "after-close-036-2"
    && runNameOfCommand(reading("test-all.mjs", null, "after-close-036-3", "")) === "after-close-036-3" && runNameOfCommand(reading("test-all.mjs", null, null, "")) === null);

  // The push check counts the stamped run by what it proved, not by how the run was started.
  const { proofOf } = await import("../../../../src/scripts/checks/push-tiers.ts");
  const node = join(decided, "spn-x", "packages", "api");
  const runs = join(node, "tests", ".output", "unit", "runs");
  mkdirSync(runs, { recursive: true });
  writeFileSync(join(runs, "after-close-036-1.json"), JSON.stringify({ run: "after-close-036-1", tier: "unit", results: [{ id: "a", status: "SUCCESS" }] }), "utf8");
  writeFileSync(join(runs, "after-close-036-1.stamp.json"), JSON.stringify({ tier: "UNIT", narrowed: false, content: "abc" }), "utf8");
  ok("[MKT.HOOKS.437] the push check counts a stamped after-close run as it counts a full run's", proofOf(join(decided, "spn-x"), "packages/api", "unit", "abc").ok === true, JSON.stringify(proofOf(join(decided, "spn-x"), "packages/api", "unit", "abc")));
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — test-run` : `\n  all ${total} passed — test-run`);
process.exit(failed ? 1 : 0);
