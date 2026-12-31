// `orientation` — its output IS the session's first screen, so the test is a byte-for-byte diff of
// the two implementations. The real workspace covers the ordinary case; fixtures cover the states
// this workspace is not in and would otherwise never be exercised: day zero, a workspace with no
// workstreams, one with exactly one open (the standing offer), and the legacy shapes.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync, cpSync, symlinkSync } from "node:fs";
import { join } from "node:path";

import { existsSync } from "node:fs";
import { resolve } from "node:path";

const HOOKS = PLUGIN;
const SCRIPTS = resolve(HOOKS, "scripts");
const EVENTS = resolve(HOOKS, "src", "scripts", "events");

// THESE SUITES ARE A BUILDER'S GATE, and they say so rather than pretending otherwise. Several cases
// name real files in the surrounding workspace — a chapter, an approach page, this workstream's own
// arcs — because what they prove is that the check agrees with the incumbent ON THE CORPUS, and a
// corpus cannot be invented. A partner holds the plugin without the workspace and runs
// `partner-shape.ts` instead, which needs nothing but the plugin itself.
const WORKSPACE = resolve(HOOKS, "..", "..", "..");

// THE PARITY ARM IS THE INCUMBENT, AND THE INCUMBENT IS GOING AWAY. Until the plugin reinstall
// deletes `hooks/scripts/`, every case runs both implementations and requires them to agree. After
// that the Python is not there to run, and each case still asserts what the port itself must decide
// — which is the half that outlives the port.
const hasPython = (name) => existsSync(resolve(SCRIPTS, name));

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { PLUGIN } from "../../../helpers/harness.mjs";
import { WORKSTREAMS } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { bindNamed } from "../../../../src/scripts/lib/window.ts";
import { AFTER_COMPACT_CEILING, SESSION_START_CEILING, SESSION_START_NOTE, SHORT_LEAD, WELCOME_LEAD, fitSessionStart, orient, shortRules, workstreams } from "../../../../src/scripts/events/orientation.ts";

// A THROWAWAY ROOT, MADE FRESH EACH RUN. This named a session scratchpad that no longer
// exists on any other machine, so the suite passed only where it was written.
const BASE = mkdtempSync(join(tmpdir(), "t-orientation-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));

function run(cmd, args, cwd) {
  try { return execFileSync(cmd, args, { encoding: "utf8", cwd, maxBuffer: 16 * 1024 * 1024 }); }
  catch (e) { return `ERROR ${String(e.stderr ?? e.message).slice(0, 400)}`; }
}

let n = 0, failed = 0;

/** Both implementations against one root, compared line for line. */
function compare(label, root, mustSay = [], mustNotSay = []) {
  n += 1;
  const py = hasPython("orientation.py") ? run("python3", [`${SCRIPTS}/orientation.py`, root], root) : null;
  const ts = run("node", [`${HOOKS}/src/scripts/events/orientation.ts`, root], root);
  const identical = py === null || py === ts;
  const says = mustSay.every((s) => ts.includes(s));
  // The short rules are the same lines in every start, day zero included (RULE.DEVEX.AGENT.089), so what a state
  // must not say is judged on the rest of the start.
  const stated = ts.replace(/## The short rules[\s\S]*?(?=\n## |$)/, "");
  const quiet = mustNotSay.every((s) => !stated.includes(s));
  const ok = identical && says && quiet && !ts.startsWith("ERROR");
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}\n        identical ${identical}${mustSay.length ? ` · says what it must ${says}` : ""}${mustNotSay.length ? ` · silent where it must be ${quiet}` : ""}`);
  if (!identical) {
    const p = py.split("\n"), t = ts.split("\n");
    let shown = 0;
    for (let i = 0; i < Math.max(p.length, t.length) && shown < 6; i += 1)
      if (p[i] !== t[i]) { console.log(`        line ${i + 1}\n          py |${p[i] ?? "(none)"}|\n          ts |${t[i] ?? "(none)"}|`); shown += 1; }
  }
  return ts;
}

function fixture(name, files = {}, folders = []) {
  const root = join(BASE, name);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });
  for (const dir of folders) mkdirSync(join(root, dir), { recursive: true });
  for (const [path, body] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, body, "utf8");
  }
  return root;
}

const repo = (type, extra = {}) => JSON.stringify({ mtype: type, ...extra }, null, 2);

// THE CORPUS CASES NEED THE WORKSPACE THIS PLUGIN NORMALLY SITS IN. Run from a copy somewhere else
// — which is how the port was proven against a tree with no `hooks/scripts/` — there is no workspace
// above it to read, and a case that cannot run must say so rather than fail.
const IN_WORKSPACE = existsSync(resolve(WORKSPACE, ".spndevex"));

// A RETURNING WINDOW, AS A FIXTURE. These two cases read the workspace above the plugin, so what they asserted turned on where the
// copy stood and what was open there that day: a worktree set holds a `.spndevex/` and is no whole workspace. The fixture holds
// one wired repository and two open workstreams, which is the ordinary window.
const ordinary = fixture("ordinary", {
  "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
  "spn-app-ts/CONCEPT.md": "# concept\n",
  "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true, "spn-surface@saasplane": true, "spn-apps@saasplane": true } }),
  [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1/state.json`]: "{}\n",
  [`.spndevex/${WORKSTREAMS}/open/043-widget-billing/arcs/N1/state.json`]: "{}\n",
});
console.log("\n=== orientation — an ordinary returning window");
compare("an ordinary window, as a returning builder sees it", ordinary,
  ["Welcome back", "The ground is read on asking", "what are we building today?"],
  ["Your team's time belongs to your product.", "I am the DevEx agent"]);

console.log("\n=== orientation — the states this workspace is not in");

compare("day zero: no spn.devex.repo.json anywhere, and workspace init already ran",
  fixture("day-zero", { "README.md": "nothing here yet\n", ".spndevex/README.md": "the workspace state, and no repo cloned yet\n" }),
  ["Your workspace is set up, and nothing is planned in it yet", "Which would you like?", "**Start a new platform.**",
   "**Join a platform your team already has.**", "**Look around first.**", "`spnutils workspace init` has already run"],
  [WORKSTREAMS, "wired", "what are we building today?", "This folder is empty"]);

// THE BUILDER'S EMPTY FOLDER. Plugins installed at user scope reach a folder nobody minted, and there init
// is still owed. `orient` is handed its root: with no `.spndevex/` to stop at, the walk from a temp folder
// climbs into whatever other suites left beside it.
{
  n += 1;
  const bare = fixture("day-zero-unminted", { "README.md": "nothing here yet\n" });
  const [message, context] = orient(bare, bare);
  const ok = message.includes("This folder is empty, which is a good place to start") && message.includes("Which would you like?")
    && context.includes("`spnutils workspace init` comes first")
    && !message.includes("Your workspace is set up") && !context.includes("has already run");
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  day zero: an empty folder nobody minted`);
}

// WHAT `workspace init` LEAVES. The organization's own three repositories stand and its dataset holds no workstream: nothing has
// started, so the door is what a partner's first window shows. An ordinary session's question named nothing they could answer.
const ORGANIZATION = {
  ".spndevex/README.md": "state\n",
  "acme-workspace/spn.devex.repo.json": repo("WORKSPACE"),
  "acme-devex/spn.devex.repo.json": repo("DEVEX"),
  "acme-infra/spn.devex.repo.json": repo("INFRA"),
  "acme-devex/data/datasets/acme-workstreams/dataset.json": "{}\n",
};
const record = (id, subject, status) => ({
  [`acme-devex/data/datasets/acme-workstreams/records/workstreams-workstream/${id}.json`]: JSON.stringify({ id, subject, status, name: subject, isActive: true }),
});
compare("[MKT.HOOKS.535] day zero: the three repositories workspace init makes, and no workstream yet",
  fixture("day-zero-organization", ORGANIZATION),
  ["Your workspace is set up, and nothing is planned in it yet", "Which would you like?", "load the `bootstrap` skill"],
  ["what are we building today?", "rung 1"]);

// THE WINDOW THAT CLOSES PART WAY. The answers are on 001's record, and offering the door again would ask for them twice.
compare("[MKT.HOOKS.535] day zero resumed: the organization workstream is open and no product has a repository",
  fixture("day-zero-resumed", { ...ORGANIZATION, ...record("1", "organization", "OPEN") }),
  ["workstream 001, the organization and its first product, is still open", "Shall we carry on?",
   "spn-devex workstream layout show 1", "never ask again for one that has it"],
  ["Which would you like?", "what are we building today?"]);

// EACH WORKSTREAM IS READ WHERE IT IS HELD. The checkout is on 002's branch, whose copy of 001 is the open one it was cut from; 001 closed since.
{
  const root = fixture("two-branches", { ...ORGANIZATION, ...record("1", "organization", "OPEN"),
    "acme-first-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }), "acme-first-ts/CONCEPT.md": "# First\n" });
  const devex = join(root, "acme-devex");
  const git = (...args) => execFileSync("git", ["-C", devex, "-c", "user.email=a@example.com", "-c", "user.name=ana", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const write = (id, subject, status) => { const [[path, text]] = Object.entries(record(id, subject, status)); writeFileSync(join(root, path), text); git("add", "."); git("commit", "-qm", `${id} ${status}`); };
  git("init", "-q", "-b", "develop"); git("commit", "-q", "--allow-empty", "-m", "start");
  git("checkout", "-q", "-b", "feat/001-organization"); write("1", "organization", "OPEN");
  git("checkout", "-q", "-b", "feat/002-first-build"); write("2", "first-build", "OPEN");
  const start = () => run("node", ["--input-type=module", "-e", `import { workstreams } from ${JSON.stringify(join(EVENTS, "orientation.ts"))}; console.log(workstreams(${JSON.stringify(root)}).map((one) => one.folder + " " + one.state).sort().join(" · "));`], root).trim();
  const tell = (label, ok, detail) => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `\n        ${detail}`}`); };
  const both = start();
  git("checkout", "-q", "feat/001-organization"); write("1", "organization", "CLOSED"); git("checkout", "-q", "feat/002-first-build");
  const closed = start();
  tell("[MKT.HOOKS.666] red: while both are open, both are listed open", both === "001-organization open · 002-first-build open", both);
  tell("[MKT.HOOKS.666] green: closed on its own branch, 001 is closed from 002's checkout", closed === "001-organization closed · 002-first-build open", closed);
  git("checkout", "-q", "develop"); git("merge", "-q", "--no-ff", "-m", "merge", "feat/001-organization"); git("branch", "-q", "-D", "feat/001-organization"); git("checkout", "-q", "feat/002-first-build");
  const merged = start();
  tell("[MKT.HOOKS.666] green: merged into develop with its branch gone, it is still closed, and the checkout has not moved", merged === closed && git("rev-parse", "--abbrev-ref", "HEAD") === "feat/002-first-build" && git("status", "--porcelain") === "", merged);
  compare("[MKT.HOOKS.666] the start names 002 as the open work, and not 001", root, ["002"], ["001"]);
}

compare("[MKT.HOOKS.535] a product's repository stands: an ordinary session, which offers the open record by its name",
  fixture("day-zero-over", { ...ORGANIZATION, ...record("1", "organization", "CLOSED"), ...record("2", "first-build", "OPEN"),
    "acme-first-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }), "acme-first-ts/CONCEPT.md": "# First\n" }),
  ["what are we building today?", "ask me to continue 002 first-build"], ["Day-0 mode", "Which would you like?"]);

// A `.spndevex/` HOLDING NOTHING BUT `.debug/` IS NO WORKSPACE. A Stop hook once wrote its session notes
// wherever a window stopped, so `/tmp` grew one, and every partner repository under it was told day 0.
compare("a partner's repository below a folder whose .spndevex holds only .debug: not day 0",
  join(fixture("stray-debug", {
    ".spndevex/.debug/sessions/s1/stop.json": "{}\n",
    "partner/acme-orders/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
  }), "partner", "acme-orders"),
  ["1 repo"], ["This folder is empty", "Day-0 mode", "no spn.devex.repo.json under"]);

compare("an estate-only workspace, rung 1",
  fixture("estate-only", {
    "spn-infra/spn.devex.repo.json": repo("INFRA"),
    "spn-infra/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true, "spn-infra@saasplane": true } }),
    ".spndevex/README.md": "state\n",
  }),
  ["1 repo\n", "Ground to act on, said only when the work reaches it: rung 1: estate only — no APPS repo yet."], ["none yet"]);

compare("an APPS repo carrying no CONCEPT.md, rung 2",
  fixture("no-concept", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true } }),
    ".spndevex/README.md": "state\n",
  }),
  ["1 repo\n", "Ground to act on, said only when the work reaches it: 1 unwired"], ["UNWIRED"]);

// EXACTLY ONE OPEN, NO OTHER SESSION — the standing offer. This workspace can never show it while
// three other windows are live here, so it exists only as a fixture.
const one = compare("exactly one workstream open: the standing offer appears",
  fixture("one-open", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true, "spn-surface@saasplane": true, "spn-apps@saasplane": true } }),
    [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1/state.json`]: "{}\n",
    [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/widget-pricing-approach.html`]: "<html></html>",
    [`.spndevex/${WORKSTREAMS}/backlog/043-parked/arcs/N1/state.json`]: "{}\n",
    [`.spndevex/${WORKSTREAMS}/closed/041-finished/arcs/N1/state.json`]: "{}\n",
  }),
  ["Or ask me to continue 042 widget-pricing", "1 workstream open (042) · 1 in backlog"], ["041-finished", "file://"]);

// ARCS NUMBERED WITH THREE DIGITS ARE COUNTED, beside one numbered with one digit, each by its data. The
// notes folder `notes/N001/` holds no arc, whatever sits in it, and a Markdown arc file is no arc.
const threeDigit = fixture("three-digit-arcs", {
  "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
  "spn-app-ts/CONCEPT.md": "# concept\n",
  [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N001/state.json`]: "{}\n",
  [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N002/state.json`]: "{}\n",
  [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N3/state.json`]: "{}\n",
  [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N9-the-old-form.md`]: "# arc\n",
  [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/notes/N001/plan.md`]: "# plan\n",
  [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/notes/N001/samples/close-message.md`]: "Closing.\n",
  [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/approach.html`]: "<html></html>",
});
// The ground is read on asking now, so the count is read from the function the status command shares.
{
  n += 1;
  const ok = workstreams(threeDigit).length === 1 && workstreams(threeDigit)[0].arcs === 3;
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  arcs kept as data N001, N002 and N3 are counted, and neither notes/N001/ nor a Markdown arc file is`);
}

compare("two open: no offer is made, because naming one would be choosing for you",
  fixture("two-open", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1/state.json`]: "{}\n",
    [`.spndevex/${WORKSTREAMS}/open/044-another/arcs/N1/state.json`]: "{}\n",
  }),
  ["2 workstreams open (042, 044)"], ["Or ask me to continue"]);

// THE CONTAINER'S OLDER NAME STILL READS, and a bare Markdown arc under `.spndevex/arcs/`, the shape
// before workstreams, is no workstream.
const legacyRoot = fixture("legacy", {
  "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
  "spn-app-ts/CONCEPT.md": "# concept\n",
  ".spndevex/sessions/open/old-subject/arcs/N1/state.json": "{}\n",
  ".spndevex/arcs/arc-older-subject.md": "# arc\n",
});
{
  n += 1;
  const found = workstreams(legacyRoot);
  const ok = found.length === 1 && found[0].legacy === "sessions/" && found[0].subject === "old-subject";
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  the container's older name still reads: sessions/, and a bare arc file is no workstream`);
}

compare("a repo with no claim at all still counts as a member, rather than being guessed at",
  fixture("no-claim", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "some-repo/.git/HEAD": "ref: refs/heads/main\n",
    ".spndevex/README.md": "state\n",
  }),
  ["2 repos"]);

// A WORKTREE SET OUTLIVES ITS WORKSTREAM ONLY BY NEGLECT (RULE.DEVEX.WORKSPACE.325). The status line names each
// one, the way it names a branch behind develop: a set whose workstream is in `closed/`, and a set no
// workstream folder carries. A set whose workstream is open or in backlog is in use, and says nothing.
const SETS = (extra = {}) => ({
  "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
  "spn-app-ts/CONCEPT.md": "# concept\n",
  [`.spndevex/${WORKSTREAMS}/open/031-in-use/arcs/N1/state.json`]: "{}\n",
  [`.spndevex/${WORKSTREAMS}/closed/033-finished/arcs/N1/state.json`]: "{}\n",
  ".worktrees/031-in-use/spn-app-ts/README.md": "a worktree\n",
  ...extra,
});
const left = compare("sets left behind: one for a closed workstream, one no workstream names",
  fixture("sets-left", SETS({
    ".worktrees/033-finished/spn-app-ts/README.md": "a worktree\n",
    ".worktrees/031-release/spn-app-ts/README.md": "a worktree\n",
  })),
  ["2 worktree sets left behind, remove each: " +
     ".worktrees/033-finished (033 is closed: spnutils workspace worktree remove 033), " +
     ".worktrees/031-release (no workstream has this name: git worktree remove, in each repository)"],
  [".worktrees/031-in-use"]);
{
  n += 1;
  // THEY ARE THE AGENT'S TO ACT ON, so they sit on its ground line and the developer's status line stays counts (DEC.DEVEX.AGENT.105).
  const ground = left.split("\n").find((line) => line.includes("worktree sets left behind")) ?? "";
  const ok = ground.startsWith("Ground to act on, said only when the work reaches it:")
    && left.split("\n").includes("1 repo · 1 workstream open (031)");
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  and they sit on the agent's ground line, never the status line${ok ? "" : ` — ${ground}`}`);
}
compare("no set on disk: the status line says nothing about sets", fixture("sets-none", SETS({ ".worktrees/031-in-use/spn-app-ts/README.md": "a worktree\n" })),
  ["1 workstream open (031)"], ["worktree set", "left behind"]);
compare("no .worktrees folder at all: the status line says nothing about sets", fixture("sets-no-folder", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    [`.spndevex/${WORKSTREAMS}/closed/033-finished/arcs/N1/state.json`]: "{}\n",
  }), ["1 repo"], ["worktree set", "left behind"]);
{
  // A window inside a set stands on the set as its root, with `.spndevex` and each member linked in.
  n += 1;
  const home = fixture("sets-from-within", SETS({ ".worktrees/033-finished/spn-app-ts/README.md": "a worktree\n" }));
  const inSet = join(home, ".worktrees", "031-in-use");
  symlinkSync(join(home, ".spndevex"), join(inSet, ".spndevex"));
  symlinkSync(join(home, "spn-app-ts"), join(inSet, "spn-app-ts-link"));
  const [, context] = orient(inSet, inSet);
  const ok = context.includes("1 worktree set left behind, remove it: .worktrees/033-finished (033 is closed:");
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  a window inside a set reads the sets from the workspace root above it`);
}

console.log("\n=== orientation — the hook form, which is what a window actually runs");
{
  n += 1;
  const root = ordinary;
  const payload = JSON.stringify({ cwd: root, session_id: "t-orientation" });
  const one = (cmd, args) => {
    try { return execFileSync(cmd, args, { input: payload, encoding: "utf8", cwd: root, maxBuffer: 16 * 1024 * 1024 }).trim(); }
    catch (e) { return `ERROR ${e.stderr}`; }
  };
  const py = hasPython("orientation.py") ? one("python3", [`${SCRIPTS}/orientation.py`, "--stdin"]) : null;
  const ts = one("node", [`${HOOKS}/src/scripts/events/orientation.ts`, "--stdin"]);
  // COMPARED AS PARSED OBJECTS, NOT AS TEXT. Python's json.dumps puts a space after each separator
  // and JSON.stringify does not, so the two strings differ while carrying identical content — and
  // the harness reads the parsed object, never the bytes.
  const same = (a, b) => JSON.stringify(JSON.parse(a)) === JSON.stringify(JSON.parse(b));
  // THE PARITY ARM IS THE INCUMBENT, AND THE INCUMBENT IS GONE. `hasPython` already guarded the
  // run; the comparison did not, so a null `py` threw inside `same` and the case read as a
  // disagreement with something that is not there. With no Python to agree with, what the case
  // still asserts is the half that outlives the port: the shape this hook must return.
  let ok = py === null;
  if (py !== null) { try { ok = same(py, ts); } catch { ok = false; } }
  let shape = false;
  try {
    const parsed = JSON.parse(ts);
    shape = Boolean(parsed.systemMessage) &&
      parsed.hookSpecificOutput?.hookEventName === "SessionStart" &&
      parsed.hookSpecificOutput.additionalContext.startsWith(`${WELCOME_LEAD}\n\n${parsed.systemMessage}`) &&
      parsed.hookSpecificOutput.additionalContext.includes("The ground is read on asking");
  } catch { shape = false; }
  ok = ok && shape;
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  --stdin returns one JSON object${py === null ? "" : ", identical to the Python"}\n        ${py === null ? "no Python to compare — shape only" : `same content ${ok || "false"}`} · systemMessage plus the agent's extra line ${shape}`);
}

console.log("\n=== a window says when it loaded wiring older than what is installed");
{
  // N16 step 3. The copy is a COPY rather than a symlink on purpose: Node resolves a symlink when it
  // computes `import.meta.url`, so a symlinked fixture would report the source path and prove
  // nothing. A real install is a copy, which is the shape being tested.
  const cache = join(BASE, "pc", "plugins", "cache", "saasplane", "spn-devex");
  mkdirSync(join(cache, "9.9.9"), { recursive: true });
  mkdirSync(join(cache, "0.0.1"), { recursive: true });
  // The installed plugin IS `src/`, so the cache holds `scripts/` and not `hooks/` — the test
  // copies what a partner actually receives.
  cpSync(join(HOOKS, "src", "scripts"), join(cache, "0.0.1", "scripts"), { recursive: true });
  // The scripts import the shared `plugin-support-lib/src/lib/` by relative path, and an install
  // receives it bundled into `dist/`. The copy runs the `.ts` source, so the shared folder sits
  // where that relative path lands, four levels above `scripts/events/`.
  cpSync(join(HOOKS, "..", "plugin-support-lib", "src", "lib"), join(cache, "..", "plugin-support-lib", "src", "lib"), { recursive: true });
  // A workspace of its own, never the one this checkout sits in: a runner holds no sibling checkouts.
  const ROOT = join(BASE, "ws");
  mkdirSync(join(ROOT, ".spndevex"), { recursive: true });
  mkdirSync(join(ROOT, "spn-infra"), { recursive: true });
  writeFileSync(join(ROOT, "spn-infra", "spn.devex.repo.json"), JSON.stringify({ mtype: "INFRA" }));
  const installed = join(cache, "0.0.1", "scripts", "events", "orientation.ts");

  const check = (label, text, must, mustNot = []) => {
    n += 1;
    const ok = must.every((m) => text.includes(m)) && mustNot.every((m) => !text.includes(m));
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}`);
  };

  check("a window behind the newest install says so, and names both versions",
    run("node", [installed, ROOT], ROOT),
    ["this window loaded", "0.0.1", "9.9.9", "take a fresh window"]);

  // N33's lesson, as a case: a retired install carries `.orphaned_at` and nothing loads it, so a
  // clock that counts one reports a window behind a version that no longer exists.
  writeFileSync(join(cache, "9.9.9", ".orphaned_at"), "retired\n");
  check("a retired install is a corpse and does not count",
    run("node", [installed, ROOT], ROOT),
    [], ["this window loaded"]);
  rmSync(join(cache, "9.9.9", ".orphaned_at"), { force: true });

  // The everyday case, and the one that must never speak: a checkout is not behind an install.
  check("running from source says nothing — a checkout IS the source",
    run("node", [`${HOOKS}/src/scripts/events/orientation.ts`, ROOT], ROOT),
    [], ["this window loaded"]);

  // [MKT.HOOKS.471] THE SESSIONSTART ROW HOLDS THE VERSION THE WINDOW LOADED, read from the install path; a copy run from source and
  // every other event hold null. Recording is on in this workspace, and the copy is made under a version of its own.
  {
    const marketCache = join(BASE, "pc2", "plugins", "cache", "spn-claude-marketplace", "spn-devex");
    cpSync(join(HOOKS, "src", "scripts"), join(marketCache, "1.2.3", "scripts"), { recursive: true });
    cpSync(join(HOOKS, "..", "plugin-support-lib", "src", "lib"), join(marketCache, "..", "plugin-support-lib", "src", "lib"), { recursive: true });
    const RECORDED = join(BASE, "ws-recorded");
    mkdirSync(join(RECORDED, ".spndevex", ".debug"), { recursive: true });
    mkdirSync(join(RECORDED, "spn-infra"), { recursive: true });
    writeFileSync(join(RECORDED, "spn-infra", "spn.devex.repo.json"), JSON.stringify({ mtype: "INFRA" }));
    writeFileSync(join(RECORDED, ".spndevex", "README.md"), "# .spndevex\n");
    writeFileSync(join(RECORDED, ".spndevex", ".debug", "switches.json"), JSON.stringify({ telemetry: true }));
    const env = { ...process.env, HOME: join(BASE, "home-recorded") };
    delete env.SPN_TELEMETRY;
    const start = (script, session) => execFileSync("node", [script, "--stdin"], {
      input: JSON.stringify({ cwd: RECORDED, session_id: session }), encoding: "utf8", cwd: RECORDED, env, maxBuffer: 16 * 1024 * 1024 });
    const rows = () => {
      try {
        return readFileSync(join(RECORDED, ".spndevex", ".debug", "telemetry", "hooks.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
      } catch { return []; }
    };
    const of = (session, event) => rows().filter((row) => row.session === session && row.event === event);
    start(join(marketCache, "1.2.3", "scripts", "events", "orientation.ts"), "t-471-installed");
    const installedRows = of("t-471-installed", "SESSION_START");
    n += 1;
    const installedOk = installedRows.length > 0 && installedRows.every((row) => row.pluginVersion === "1.2.3");
    if (!installedOk) failed += 1;
    console.log(`  ${installedOk ? "PASS" : "FAIL"}  [MKT.HOOKS.471] the SessionStart row of a copy under .../cache/spn-claude-marketplace/spn-devex/1.2.3/ holds '1.2.3'`);
    start(`${HOOKS}/src/scripts/events/orientation.ts`, "t-471-source");
    const sourceRows = of("t-471-source", "SESSION_START");
    n += 1;
    const sourceOk = sourceRows.length > 0 && sourceRows.every((row) => row.pluginVersion === null);
    if (!sourceOk) failed += 1;
    console.log(`  ${sourceOk ? "PASS" : "FAIL"}  [MKT.HOOKS.471] a copy run from source holds null`);
    try {
      execFileSync("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], {
        input: JSON.stringify({ cwd: RECORDED, session_id: "t-471-pre", tool_name: "Bash", tool_input: { command: "ls" } }),
        encoding: "utf8", cwd: RECORDED, env, maxBuffer: 16 * 1024 * 1024 });
    } catch { /* a refusal is not the point; the row is */ }
    const preRows = of("t-471-pre", "PRE_TOOL_USE");
    n += 1;
    const preOk = preRows.length > 0 && preRows.every((row) => row.pluginVersion === null);
    if (!preOk) failed += 1;
    console.log(`  ${preOk ? "PASS" : "FAIL"}  [MKT.HOOKS.471] a PreToolUse row holds null`);
  }
}

// ── the closing question is CONDITIONAL, and the hook cannot see the condition (N54) ──

// `SessionStart` fires before the developer has typed, so the script cannot know whether the first
// message carries a handover block. The question is therefore always right to EMIT, and the thing
// that had to change is the instruction the agent reads beside it. A developer who arrives with a
// handover block and is asked "what are we building?" has to retype what the block already said —
// and a handover block is the one artifact built to stop work living only in a conversation.
//
// So this case asserts both halves at once: the ground is unchanged, and the note now carries the
// condition. Asserting only the note would pass over a regression that silenced the question.
console.log("\n=== orientation — the closing question is asked only when nothing was said");

{
  /** Same tally as `compare`, for assertions over one captured render rather than two. */
  const says = (label, ok) => {
    n += 1;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}`);
  };

  const ground = fixture("conditional-ask", {
    "spn-infra/spn.devex.repo.json": repo("INFRA"),
    ".spndevex/README.md": "state\n",
  });
  const text = run("node", [`${HOOKS}/src/scripts/events/orientation.ts`, ground], ground);

  says("the ground still ends with the question, because the hook cannot see the first message",
    text.includes("what are we building today?"));
  says("and the note now makes asking it conditional",
    text.includes("Ask the closing question ONLY when the first message does not say what to do"));
  says("it names what replaces the question, rather than only forbidding it",
    text.includes("A handover block, an arc name, or any named next step replaces it"));
  says("and the standing offer is the script's to print, only with exactly one workstream open and no other session live",
    !text.includes("Or ask me to continue") && !text.includes("The standing offer"));
}

// ── the welcome, and one status line (N116 row 6 item 2) ──
//
// THE WELCOME IS COMPARED WORD FOR WORD, because it is approved text and a paraphrase is a change
// nobody reviewed. HOME is pointed at a fixture so the name the heading greets is chosen here rather
// than read from whoever runs the suite, and so no real plugin cache reaches the status line.
console.log("\n=== orientation — the welcome word for word, and one status line");
{
  const says = (label, ok) => {
    n += 1;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}`);
  };

  // THE APPROVED WORDS, 12-26: the first visit's three lines carry no name beyond the heading, and the partner sentence is folded into the 👥 line.
  const PARTNER_SENTENCE = "I'll also speak up for the partners who build on what we ship.";
  const body = (name = null, builder = false) => [
    "*The AI-native, DevEx-first foundation for building and launching secure, scalable, compliance-ready SaaS products.*",
    "\n&nbsp;\n",
    "🤖 I'm your DevEx agent. I've read every standard in this workspace, so you can spend your time on the product, not on the rules.",
    "\n&nbsp;\n",
    "🧭 We'll take things from the first idea to a running product together, one stage at a time, and I'll make sure each step is proven before we move on.",
    "\n&nbsp;\n",
    "👥 When we talk something through, I'll bring in the voices you'd want in the room: product and design, engineering, quality and security, data, and the people who sell and support it."
      + (builder ? ` ${PARTNER_SENTENCE}` : ""),
  ].join("\n");
  /** The approved welcome under `heading`, for `name`, then exactly one status line, and nothing else. */
  const isWelcome = (message, heading, name = null) => message.startsWith(`${heading}\n\n${body(name)}\n\n&nbsp;\n\n`)
    && message.slice(`${heading}\n\n${body(name)}\n\n&nbsp;\n\n`.length).split("\n").filter(Boolean).length === 1;
  const GROUND = "Ground to act on, said only when the work reaches it: ";
  const statusOf = (message) => message.split("\n").filter(Boolean).at(-1);

  const home = (name) => {
    const dir = join(BASE, `home-${name ?? "anonymous"}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, ".claude.json"),
      JSON.stringify(name ? { oauthAccount: { displayName: `${name} Tester` } } : {}), "utf8");
    return dir;
  };
  const hook = (root, name, script = `${HOOKS}/src/scripts/events/orientation.ts`, workspaceKey = null) => {
    const env = { ...process.env, HOME: home(name), SPN_TELEMETRY: "off" };
    delete env.SPN_DEVEX_AGENT_WORKSPACE;
    if (workspaceKey !== null) env.SPN_DEVEX_AGENT_WORKSPACE = workspaceKey;
    try {
      const out = execFileSync("node", [script, "--stdin"], {
        input: JSON.stringify({ cwd: root, session_id: "t-orientation" }), encoding: "utf8", cwd: root,
        env, maxBuffer: 16 * 1024 * 1024 });
      const parsed = JSON.parse(out);
      return { message: parsed.systemMessage, context: parsed.hookSpecificOutput.additionalContext };
    } catch (e) { return { message: `ERROR ${e.stderr ?? e.message}`, context: "" }; }
  };
  const wired = JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true, "spn-surface@saasplane": true, "spn-apps@saasplane": true } });

  // A first visit is a workspace with no workstream in any state, and nothing else decides it.
  const first = fixture("first-visit", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": wired,
    "spn-infra/spn.devex.repo.json": repo("INFRA"),
    "spn-infra/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true, "spn-infra@saasplane": true } }),
    ".spndevex/README.md": "state\n",
  });
  const firstNamed = hook(first, "Dhruv");
  says("a first visit greets by name with the first-visit heading, then the approved welcome",
    isWelcome(firstNamed.message, "# 👋 Welcome to SaaS Plane, Dhruv. Let's build something great.", "Dhruv"));
  // THE TWO VARIANTS follow SPN_DEVEX_AGENT_WORKSPACE: set and naming this workspace is a builder's;
  // unset, or naming another place, is a partner's.
  const HEADING = "# 👋 Welcome to SaaS Plane, Dhruv. Let's build something great.";
  const elsewhere = mkdtempSync(join(tmpdir(), "t-orientation-elsewhere-"));
  says("N023-85: the workspace the key names hears the partner sentence",
    hook(first, "Dhruv", undefined, first).message.startsWith(`${HEADING}\n\n${body("Dhruv", true)}\n\n&nbsp;\n\n`)
    && hook(first, "Dhruv", undefined, first).message.includes(PARTNER_SENTENCE));
  says("N023-85: with the key unset, the partner variant omits it",
    isWelcome(hook(first, "Dhruv").message, HEADING, "Dhruv") && !hook(first, "Dhruv").message.includes("every partner who builds"));
  says("N023-85: with the key naming a different folder, the partner variant omits it",
    isWelcome(hook(first, "Dhruv", undefined, elsewhere).message, HEADING, "Dhruv")
    && !hook(first, "Dhruv", undefined, elsewhere).message.includes("every partner who builds"));
  says("with no name, only the name's clause drops",
    isWelcome(hook(first, null).message, "# 👋 Welcome to SaaS Plane. Let's build something great."));

  const returning = fixture("returning", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": wired,
    [`.spndevex/${WORKSTREAMS}/closed/041-finished/arcs/N1/state.json`]: "{}\n",
  });
  const returned = hook(returning, "Dhruv");
  says("any workstream, even a closed one, makes it a returning visit: the return heading, then the status line, and no body lines",
    returned.message.startsWith("# 👋 Welcome back, Dhruv.\n\n") && !returned.message.includes("DevEx agent") && !returned.message.includes("🧭")
    && returned.message.split("\n").filter(Boolean).length === 2, returned.message);
  says("a returning visit with no name drops only the name's clause",
    hook(returning, null).message.startsWith("# 👋 Welcome back.\n\n"));

  // THE KNOWN-BAD CASE. The check above has to reject the welcome it replaced, or it proves nothing.
  const OLD = "# Welcome to SaaS Plane, Dhruv! Good to see you 👋\n\n## Your team's time belongs to your product. 🚀\n\n"
    + "**The AI-native, DevEx-first foundation for building and launching secure, scalable, compliance-ready SaaS products.**\n\n"
    + "🤖 **I am the DevEx agent** — think of me as your engineering brain for this platform, and I work on it with you.\n\n"
    + "1 repo · 1 workstream open (042)";
  says("the old welcome fails the same check, under either heading",
    !isWelcome(OLD, "# Welcome to SaaS Plane, Dhruv! Good to see you 👋")
    && !isWelcome(OLD, "# 👋 Welcome back, Dhruv."));
  says("and no render carries a word of it",
    [firstNamed.message, firstNamed.context].every((text) =>
      !text.includes("Your team's time belongs to your product.") && !text.includes("I am the DevEx agent")
      && !text.includes("Tell me what you want to build")));

  // THE STATUS LINE: counts only, each dropped at zero. Every problem is a clause of the agent's ground line instead.
  const busy = fixture("status-busy", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": wired,
    "spn-app-py/spn.devex.repo.json": repo("APPS", { stack: "PY" }),
    "spn-app-py/CONCEPT.md": "# concept\n",
    "spn-app-py/.claude/settings.json": wired,
    [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1/state.json`]: "{}\n",
    [`.spndevex/${WORKSTREAMS}/open/044-another/arcs/N1/state.json`]: "{}\n",
    [`.spndevex/${WORKSTREAMS}/backlog/043-parked/arcs/N1/state.json`]: "{}\n",
    [`.spndevex/${WORKSTREAMS}/closed/041-finished/arcs/N1/state.json`]: "{}\n",
  });
  const plain = hook(busy, "Dhruv");
  // [MKT.HOOKS.487] The book's ladder has four rows. A concept with few nodes below it, as the fixtures here hold, is an ordinary session
  // and prints no rung line.
  says("the status line names repos, open workstreams by number and the backlog; closed is not a part",
    statusOf(plain.message) === "2 repos · 2 workstreams open (042, 044) · 1 in backlog");
  says("[MKT.HOOKS.487] APPS repos with a concept and fewer than three nodes read as an ordinary session and print no rung line",
    !plain.context.includes("rung ") && !plain.context.includes("very few nodes"));
  says("a part at zero is dropped, and one of each reads in the singular",
    statusOf(hook(returning, null).message) === "1 repo");
  says("the closing question greets the developer by name, and drops the name's clause without one",
    plain.context.includes("So, Dhruv — what are we building today?") && hook(returning, null).context.includes("So — what are we building today?"));

  const nodes = {};
  for (const node of ["a", "b", "c"]) nodes[`spn-app-ts/apps/${node}/spn.apps.kind.json`] = "{}";
  const ordinary = fixture("status-ordinary", {
    ...nodes,
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": wired,
    [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1/state.json`]: "{}\n",
  });
  says("an ordinary session adds no clause at all",
    statusOf(hook(ordinary, null).message) === "1 repo · 1 workstream open (042)");

  const unwired = fixture("status-unwired", {
    ...nodes,
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true } }),
    ".spndevex/README.md": "state\n",
  });
  const unwiredOut = hook(unwired, null);
  says("an unwired repository is a clause of the agent's ground line, and the status line stays counts",
    statusOf(unwiredOut.message) === "1 repo" && unwiredOut.context.includes(`${GROUND}1 unwired.`)
    && isWelcome(unwiredOut.message, "# 👋 Welcome to SaaS Plane. Let's build something great."));
  says("the stack claim selects no plugin: an APPS repo loading spn-surface and spn-apps is wired",
    !statusOf(hook(ordinary, null).message).includes("unwired"));
  const appsAlone = fixture("status-apps-without-surface", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true, "spn-apps@saasplane": true } }),
    ".spndevex/README.md": "state\n",
  });
  says("an APPS repo loading spn-apps without spn-surface is unwired (DEC.DEVEX.AGENT.039)",
    hook(appsAlone, null).context.includes(`${GROUND}1 unwired`));

  const lower = fixture("status-lower-rung", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/.claude/settings.json": wired,
    ".spndevex/README.md": "state\n",
  });
  const lowerOut = hook(lower, null);
  const emptyRoot = fixture("rung-0", { ".spndevex/README.md": "state\n" });
  says("[MKT.HOOKS.487] the four rungs are the book's four rows: empty, estate only, a concept missing, and building (silent)",
    hook(emptyRoot, null).context.includes("Day-0 mode")
    && hook(fixture("rung-1", { "spn-infra/spn.devex.repo.json": repo("INFRA"), ".spndevex/README.md": "state\n" }), null).context.includes("rung 1: estate only")
    && lowerOut.context.includes(`${GROUND}rung 2: an APPS repo carries no CONCEPT.md`)
    && !hook(ordinary, null).context.includes("rung "));
  says("a lower rung is a clause of the agent's ground line, never the status line",
    statusOf(lowerOut.message) === "1 repo" && lowerOut.context.includes(`${GROUND}rung 2: an APPS repo carries no CONCEPT.md — spn-app-ts.`)
    && isWelcome(lowerOut.message, "# 👋 Welcome to SaaS Plane. Let's build something great."));

  // A STALE PLUGIN: a marketplace source whose bytes differ from the newest cached copy.
  const stale = fixture("status-stale", {
    ...nodes,
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": wired,
    "market/.claude-plugin/marketplace.json": JSON.stringify({ plugins: [{ name: "spn-devex", source: "./devex" }] }),
    "market/devex/scripts/a.ts": "the source, edited after the install\n",
    ".spndevex/README.md": "state\n",
  });
  mkdirSync(join(stale, ".claude"), { recursive: true });
  writeFileSync(join(stale, ".claude", "settings.json"), JSON.stringify({
    enabledPlugins: { "spn-devex@saasplane": true },
    extraKnownMarketplaces: { saasplane: { source: { source: "directory", path: join(stale, "market") } } } }), "utf8");
  const cached = join(home("Stale"), ".claude", "plugins", "cache", "saasplane", "spn-devex", "1.0.0", "scripts");
  mkdirSync(cached, { recursive: true });
  writeFileSync(join(cached, "a.ts"), "the install\n", "utf8");
  const staleOut = hook(stale, "Stale");
  says("a stale plugin is a clause of the agent's ground line",
    statusOf(staleOut.message) === "1 repo" && staleOut.context.includes(`${GROUND}cache stale — spn-devex`)
    && isWelcome(staleOut.message, "# 👋 Welcome to SaaS Plane, Stale. Let's build something great.", "Stale"));

  // A WINDOW BEHIND THE NEWEST INSTALL: the copy made by the case above, run as the hook.
  const behindCopy = join(BASE, "pc", "plugins", "cache", "saasplane", "spn-devex", "0.0.1", "scripts", "events", "orientation.ts");
  const behindOut = hook(ordinary, null, behindCopy);
  says("a window running an older install is a clause of the agent's ground line, and the full warning stays with the agent",
    statusOf(behindOut.message) === "1 repo · 1 workstream open (042)"
    && behindOut.context.includes(`${GROUND}this window runs spn-devex 0.0.1, 9.9.9 is installed`)
    && behindOut.context.includes("take a fresh window") && !behindOut.message.includes("take a fresh window"));

  // THE TABLES ARE FOR WHEN YOU ASK: in the agent's context, never in the developer's pane.
  const tables = ["## The ground", "### Repositories", "| Repo | Law |", "### Workstreams"];
  const closing = ["So — what are we building today?", "Or ask me to continue 042 widget-pricing"];
  const offer = hook(ordinary, null);
  says("the developer's pane carries the welcome and the status line and no table",
    [...tables, ...closing].every((t) => !offer.message.includes(t)));
  says("the agent's context opens with the lead line, then the same opening, then the closing question, and no table",
    offer.context.startsWith(`${WELCOME_LEAD}\n\n${offer.message}`) && closing.every((t) => offer.context.includes(t))
    && tables.every((t) => !offer.context.includes(t)));
  says("the lead line says the welcome comes word for word and whole, before any tool call, and names every part of each form",
    WELCOME_LEAD.includes("word for word and whole, before any tool call")
    && WELCOME_LEAD.includes("the heading, the italic line, and the 🤖, 🧭 and 👥 lines, each whole, with the `&nbsp;` spacer line after the italic line and after each of the three, then the status line and the clock line.")
    && WELCOME_LEAD.includes("A return's is the heading, the status line and the clock line, nothing more.")
    && WELCOME_LEAD.includes("# 👋 Picking up where we left off") && WELCOME_LEAD.includes("Trim nothing."));
  // N116 row 8, F1: a question and a pasted handover were the prompts that cut the welcome short.
  says("the lead line names the two prompts that cut the welcome, and puts the answer after it",
    WELCOME_LEAD.includes("a question and a pasted handover included") && WELCOME_LEAD.includes("The prompt is answered after it, never instead of it."));
  // 025 N020: Claude Code shows the agent the first 2 KB of a long session-start text and keeps the rest
  // in a file. The instruction once sat after the tables, at byte 2,934, so the agent never saw it.
  const status = statusOf(offer.message);
  says("N020: the lead line, the welcome and the status line end inside the first 2,000 bytes",
    Buffer.byteLength(offer.context.slice(0, offer.context.indexOf(status) + status.length), "utf8") < 2000);
  says("N020 known-bad: no instruction to say the welcome stands below the tables",
    !offer.context.slice(offer.context.indexOf("## The ground")).includes("word for word"));
  says("the note reads the ground on asking, by the status command",
    offer.context.includes("The ground is read on asking: run `spnutils workspace status` for *where are we?*"));
  says("known-bad: the loose wording the proof windows shortened is gone",
    !offer.context.includes("Open your first reply with the welcome above, whatever the prompt, then the status line"));
  // N116 row 8, F5: a handover window took over a row another window had marked in progress.
  says("the pick-up line has one shape, after the status line",
    offer.context.includes("under the status line, one line: *Picking up N<nn> — <the arc's title>, at row <n>: <what the row does>.*"));
  // [MKT.HOOKS.482] The session-start note tells the agent to say the picking-up line and to name a model mismatch before acting.
  says("[MKT.HOOKS.482] the note tells a handover window to say the picking-up line and to name a model mismatch before acting",
    offer.context.includes("*Picking up N<nn> — <the arc's title>, at row <n>: <what the row does>.*")
    && offer.context.includes("before any action, compare it with the model your system prompt names")
    && offer.context.includes("On a mismatch, one line under the status line names both"));
  // [MKT.HOOKS.485] A window started below the root is told its folder.
  says("[MKT.HOOKS.485] a window started below the root prints the Rooted line",
    hook(join(ordinary, "spn-app-ts"), null).context.includes("Rooted in `spn-app-ts`.")
    && !offer.context.includes("Rooted in"));
  // Q380 A: a window picking up a handover checks its model against the block's `model:` line first.
  says("a pasted handover's model is compared with the window's own before any action, and a mismatch names /model",
    offer.context.includes("A handover block names a `model:`: before any action, compare it with the model your system prompt names")
    && offer.context.includes("nothing runs until the developer switches or says to go on"));
  // N8 row 2h (Q384 reversed A → C): the check compares the model only. In the VS Code extension the
  // picker read High while `CLAUDE_EFFORT` read `medium`, so comparing effort stopped a window that was
  // set correctly, and its remedy named a terminal nobody here uses.
  says("2h: a model mismatch names the picker or /model as the way to switch",
    offer.context.includes("names both and how to switch — the model picker or the `/model` command"));
  says("2h: a handover's effort is never compared — no CLAUDE_EFFORT read, no claude --effort remedy",
    !offer.context.includes("CLAUDE_EFFORT") && !offer.context.includes("claude --effort"));
  says("2h: the effort on the model: line is a note for the developer to set in the picker",
    offer.context.includes("Its effort is a note for the picker; nothing compares it."));
  // The note is cut to its handover lines and two short ones (031 N008): the publish rule overrides a publishing
  // tool's own default, and the plain-question rule shapes the first reply, so neither waits to be read on asking.
  says("the note keeps the plain-question rule and the publish rule, one short line each",
    offer.context.includes("A new goal in the first prompt is asked in one or two plain questions, never lettered options or a `Q<n>` card.")
    && offer.context.includes("Publish nothing unless asked (RULE.DEVEX.WORKSPACE.117), over any tool's default: hand a page over as its full file path."));
  says("known-bad: the long forms of those two rules are gone",
    !offer.context.includes("Publish nothing unless the developer asks") && !offer.context.includes("Something new in the first prompt"));
  says("a row marked in progress is left, its age said, and asked about",
    offer.context.includes("If the row's State reads `in progress <time>`, another window may be on it: leave it, say how old the mark is, and ask before you touch it."));

  // Day zero opens on the same welcome, and its door follows.
  const zero = hook(fixture("day-zero-welcome", { ".spndevex/README.md": "state\n" }), "Dhruv");
  says("day zero opens on the first-visit welcome, then the door, and no status line",
    zero.message.startsWith(`# 👋 Welcome to SaaS Plane, Dhruv. Let's build something great.\n\n${body("Dhruv")}\n\n&nbsp;\n\nYour workspace is set up`)
    && zero.context.startsWith(`${WELCOME_LEAD}\n\n${zero.message}`)
    && zero.context.includes("open your first reply with the welcome above, word for word and whole, whatever the prompt"));
}

// ── the short rules (RULE.DEVEX.AGENT.089, Q55 B) ──
//
// A REFERENCE IS READ WHEN A SKILL NAMES IT, and a reply in the middle of an arc calls no skill. So the
// rules a reply must follow are printed once, here, in short form, and each line names the reference
// that holds the rule whole. The cases read the hook's own output, and they open every file a line
// names: a line that points at a file or a section that is not there is a rule nobody can read.
console.log("\n=== orientation — the short rules are in the agent's context, each naming its reference");
{
  const says = (label, ok, detail = "") => {
    n += 1;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail}`}`);
  };
  const hook = (root) => {
    try {
      const out = execFileSync("node", [`${HOOKS}/src/scripts/events/orientation.ts`, "--stdin"], {
        input: JSON.stringify({ cwd: root, session_id: "t-orientation-rules" }), encoding: "utf8", cwd: root,
        env: { ...process.env, SPN_TELEMETRY: "off" }, maxBuffer: 16 * 1024 * 1024 });
      const parsed = JSON.parse(out);
      return { message: parsed.systemMessage, context: parsed.hookSpecificOutput.additionalContext };
    } catch (e) { return { message: `ERROR ${e.stderr ?? e.message}`, context: "" }; }
  };
  // THE LINES COME FROM THE RULES INDEX THE BUILD WRITES FROM THE BOOK, never from words typed in the hook. A fixture
  // index stands in for it: one entry for each `short` rule, with the sentence its ref restates it with.
  const entry = (id, text, ref, heading, short = true) =>
    ({ id, level: "MUST", params: short ? { short: true } : { check: "x" }, class: short ? "stated" : "checked",
      ...(short ? { line: { text, ref, heading } } : {}) });
  const A = "refs/devex/agent/agent.md", L = "refs/devex/agent/lenses.md", W = "refs/devex/workspace/workstream.md";
  const index = { schemaVersion: 1, book: { repository: "spn-foundation", commit: "abc" }, rules: [
    entry("RULE.DEVEX.AGENT.001", "Lenses take part in any discussion about a shape, mid-run too.", A, "One agent, and the lenses take part as views"),
    entry("RULE.DEVEX.AGENT.002", "Three signs set how many views speak: it crosses a repository, changes what a partner builds on, or sets a pattern.", L, "Which views speak, and how many"),
    entry("RULE.DEVEX.AGENT.003", "No sign: the owning view, one sentence. One: the architect's and the owner's. Two or more: the starting group with product and partner, each a fresh agent.", L, "How a view is made"),
    entry("RULE.DEVEX.AGENT.004", "Each view speaks in its own voice, as a colleague, never a slogan; on a card, one or two sentences, no option by letter.", L, "A view is shown in its own voice"),
    entry("RULE.DEVEX.AGENT.005", "Reply as one person to another: full sentences, tables only for facts, one meaning-icon first; a failure opens straight.", A, "A reply speaks as a teammate: the moment chooses its register, its icon and its shape"),
    entry("RULE.DEVEX.AGENT.006", "A decision setting a shape, a name, a member, a check or a dependency's direction goes to the developer before it is built, unless a rule settles it.", A, "Every prompt is read before anything moves"),
    entry("RULE.DEVEX.AGENT.007", "Structure before content: show the units, names and grouping first.", "refs/devex/function/ideate.md", "Structure comes before content, and outside knowledge is marked"),
    entry("RULE.DEVEX.AGENT.008", "**Needs you** opens a reply only to raise a card (in full, once) or to end or stop the work (a line per open card).", W, "The reply while work runs shows what needs you, then what moved"),
    entry("RULE.DEVEX.AGENT.009", "Arcs are yours to manage; a new workstream is the developer's call.", W, "A new subject: another arc, or a workstream of its own"),
    entry("RULE.DEVEX.AGENT.010", "No script flags a discussion about a shape; you judge.", A, "The rules of a reply reach you at session start, in short form"),
    entry("RULE.DEVEX.AGENT.011", "A checked rule is held by its check, so it has no line.", A, "x", false),
  ] };
  const HEADING = "## The short rules";
  const block = shortRules(index);
  const lines = block.split("\n").filter((line) => line.startsWith("- "));

  says("[MKT.HOOKS.90] the block opens with the heading", block.startsWith(HEADING));
  says("[MKT.HOOKS.90] it is one line for each `short` rule, and a rule held by a check has none",
    lines.length === 10, `got ${lines.length} rule lines`);
  // A LINE ENDS ON ITS RULE'S NUMBER, never its section heading: the heading cost three times the room (DEC.DEVEX.AGENT.105).
  says("[MKT.HOOKS.90] each ref's path stands once above the lines it holds, and each line ends on its rule's number",
    (block.match(/^\*\*`refs\/[^`]+\.md`\*\*$/gm) ?? []).length === 4
    && lines.every((line) => / \((AGENT|WORKSPACE|FUNCTION)\.\d{3}\)$/.test(line)) && !lines.some((line) => line.includes(" § ")));
  says("known-bad: no line asks for a person at the table, the wording the developer's correction replaced",
    block.length > 0 && !block.includes("person at the table") && !block.includes("one or two plain sentences"));
  says("[MKT.HOOKS.90] without an index there is no block, and the window still starts", shortRules(null) === "");

  for (const [what, words] of [
    ["lenses take part in any discussion about a shape, mid-run too",
      ["Lenses take part in any discussion about a shape", "mid-run too"]],
    ["the three signs", ["it crosses a repository", "changes what a partner builds on", "sets a pattern"]],
    ["what each number of signs brings",
      ["No sign: the owning view, one sentence", "One: the architect's and the owner's",
       "Two or more: the starting group with product and partner", "a fresh agent"]],
    ["a view speaks in its own voice, as a colleague, never a slogan",
      ["in its own voice", "as a colleague, never a slogan"]],
    ["on a card a view is one or two sentences, and names no option by its letter",
      ["on a card, one or two sentences", "no option by letter"]],
    ["a reply reads as one person to another",
      ["Reply as one person to another", "full sentences", "tables only for facts"]],
    ["one meaning-icon first, and a failure opens straight",
      ["one meaning-icon first", "a failure opens straight"]],
    ["a shape-setting decision is put to the developer before it is built",
      ["setting a shape, a name, a member, a check or a dependency's direction goes to the developer before it is built"]],
    ["structure before content", ["Structure before content"]],
    ["Needs you opens a reply only to raise a card or to end or stop the work",
      ["**Needs you** opens a reply only to raise a card", "(in full, once)", "a line per open card"]],
    ["arcs are the agent's to manage, and a workstream is the developer's call",
      ["Arcs are yours to manage", "a new workstream is the developer's call"]],
    ["no script judges whether a prompt is such a discussion", ["No script flags a discussion about a shape"]],
  ]) {
    const missing = words.filter((word) => !block.includes(word));
    says(`[MKT.HOOKS.90] a line states: ${what}`, missing.length === 0, `missing: ${missing.join(" | ")}`);
  }

  // EVERY SECTION A LINE NAMES IS A HEADING THE REF REALLY HAS.
  const broken = [];
  for (const rule of index.rules.filter((one) => one.line)) {
    let text = "";
    try { text = readFileSync(resolve(HOOKS, "src", rule.line.ref), "utf8"); } catch { broken.push(`${rule.line.ref} is not a file`); continue; }
    if (!text.split("\n").some((heading) => /^#{2,4} /.test(heading) && heading.replace(/^#+ /, "").trim() === rule.line.heading.trim()))
      broken.push(`${rule.line.ref} has no section "${rule.line.heading}"`);
  }
  says("[MKT.HOOKS.90] every reference named is a file of the plugin, and every section named is a heading in it", broken.length === 0, broken.join(" | "));

  // THE INDEX THE BUILD WRITES IS HELD TO THE SAME READER, where this checkout has one: a `short` entry with no line fails.
  const written = join(HOOKS, "src", "refs", "rules.json");
  if (existsSync(written)) {
    const real = JSON.parse(readFileSync(written, "utf8"));
    const unlined = real.rules.filter((rule) => rule.params.short && !rule.line).map((rule) => rule.id);
    says("[MKT.HOOKS.90] every `short` rule in the written index has a line", unlined.length === 0, `no line: ${unlined.join(" | ")}`);
    const lost = [];
    for (const rule of real.rules.filter((one) => one.line)) {
      let text = "";
      try { text = readFileSync(resolve(HOOKS, "src", rule.line.ref), "utf8"); } catch { lost.push(`${rule.line.ref} is not a file`); continue; }
      if (!text.split("\n").some((heading) => /^#{2,4} /.test(heading) && heading.replace(/^#+ /, "").trim() === rule.line.heading.trim()))
        lost.push(`${rule.line.ref} has no section "${rule.line.heading}"`);
    }
    says("[MKT.HOOKS.90] and every heading it names exists in its ref", lost.length === 0, lost.join(" | "));
  }
  const noLine = { ...index, rules: [{ id: "RULE.DEVEX.AGENT.099", level: "MUST", params: { short: true }, class: "stated" }] };
  says("[MKT.HOOKS.90] known-bad: a `short` entry with no line is found by the reader the index is held to",
    noLine.rules.filter((rule) => rule.params.short && !rule.line).length === 1 && shortRules(noLine) === "");

  // THE START STAYS UNDER ITS CEILING WITH THIRTY-TWO LINES.
  const many = { ...index, rules: Array.from({ length: 32 }, (_, at) =>
    entry(`RULE.DEVEX.AGENT.${String(200 + at)}`, `${"A short sentence that stands alone and says what to do. ".repeat(3).trim()}`, `refs/devex/agent/r${at % 8}.md`, "Heading")) };
  const full = fitSessionStart("H".repeat(2500), [{ text: shortRules(many), rank: 1, readAt: "the short rules" }]);
  says(`[MKT.HOOKS.90] a fixture start with thirty-two short lines stays under ${SESSION_START_CEILING} characters (${full.length})`,
    full.length <= SESSION_START_CEILING && full.includes("A short sentence"));
}

// ── the plugin's migrations (RULE.DEVEX.AGENT.094) ──
//
// A WINDOW'S START IS WHERE THE PLUGIN'S MIGRATIONS ARE COMPARED WITH THE WORKSPACE'S LEDGER, and what
// is pending is told to the agent once, before anything else runs. The same workspace is read three
// times: in the old shape with an empty ledger, with 001 recorded, and kept as data with nothing recorded.
console.log("\n=== orientation — a pending plugin migration is the agent's first task");
{
  const says = (label, ok, detail = "") => {
    n += 1;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail}`}`);
  };
  const hook = (root) => {
    try {
      const out = execFileSync("node", [`${HOOKS}/src/scripts/events/orientation.ts`, "--stdin"], {
        input: JSON.stringify({ cwd: root, session_id: "t-orientation-migrations" }), encoding: "utf8", cwd: root,
        env: { ...process.env, SPN_TELEMETRY: "off" }, maxBuffer: 16 * 1024 * 1024 });
      const parsed = JSON.parse(out);
      return { message: parsed.systemMessage, context: parsed.hookSpecificOutput.additionalContext };
    } catch (e) { return { message: `ERROR ${e.stderr ?? e.message}`, context: "" }; }
  };
  const HEADING = "### Plugin migrations — before any other work";
  const ground = {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    ".spndevex/README.md": "state\n",
  };
  const old = fixture("migration-pending", { ...ground, [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1-a.md`]: "# arc\n" });
  const pending = hook(old);
  says("red: an arc kept as Markdown and an empty ledger — the agent is told 001 is pending, with its steps",
    pending.context.includes(HEADING) && /- \*\*001\*\* \(spn-devex /.test(pending.context) && pending.context.includes("open/042-widget-pricing: 1 arc(s) kept as Markdown"),
    pending.context.slice(pending.context.indexOf("### Plugin"), pending.context.indexOf("### Plugin") + 400));
  says("it comes before the closing question", pending.context.indexOf(HEADING) < pending.context.indexOf("what are we building today?"));
  says("the developer's pane does not show it", !pending.message.includes(HEADING) && !pending.message.includes("migration"));
  writeFileSync(join(old, ".spndevex", "migrations.jsonl"),
    `${JSON.stringify({ plugin: "spn-devex", id: "001", version: "0.40.0", at: "2026-10-18T10:20+05:30", by: "t", how: "agent" })}\n`);
  const recorded = hook(old).context;
  says("green: once the ledger records 001, the window's start says nothing of it", !/\*\*001\*\*|- 001[:,]/.test(recorded), recorded.slice(recorded.indexOf(HEADING), recorded.indexOf(HEADING) + 300));
  const current = hook(fixture("migration-nothing", { ...ground, [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1/state.json`]: "{}\n" }));
  says("kept as data and no ledger — a new workspace is told of no migration", !current.context.includes(HEADING));
  const begun = hook(fixture("migration-begun", { ...ground, ".spndevex/migrations.jsonl": `${JSON.stringify({ plugin: "spn-devex", id: "001", version: "0.40.0", at: "2026-10-18T10:20+05:30", by: "t", how: "nothing to do" })}\n`,
    [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1/state.json`]: "{}\n" }));
  // THE IDS ARE THE REGISTRY'S OWN, so a migration added later never leaves this case reading a list that was true once.
  const { MIGRATIONS } = await import("../../../../src/scripts/lib/migrations/index.ts");
  const ids = MIGRATIONS.map((one) => one.id).slice(1);
  says("kept as data and the ledger begun — one line says every other migration has nothing to do, and the command that records them",
    begun.context.includes(HEADING) && begun.context.includes(`- ${ids.join(", ")}: the check finds nothing in the old shape — \`spn-devex plugin migration write ${ids.join(" ")}\``),
    begun.context.slice(begun.context.indexOf(HEADING), begun.context.indexOf(HEADING) + 500));
}


// ── the session start fetches every member, names a branch behind develop, and stays small (031 N008) ──
console.log("\n=== orientation — the fetch, the behind-develop clause and the size");
{
  const says = (label, ok, detail = "") => {
    n += 1;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail}`}`);
  };
  const git = (dir, ...args) => execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@t", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const hookIn = (root, env = {}) => {
    const started = Date.now();
    const out = execFileSync("node", [`${HOOKS}/src/scripts/events/orientation.ts`, "--stdin"], {
      input: JSON.stringify({ cwd: root, session_id: "t-orientation-fetch" }), encoding: "utf8", cwd: root,
      env: { ...process.env, SPN_TELEMETRY: "off", ...env }, maxBuffer: 16 * 1024 * 1024 });
    const parsed = JSON.parse(out);
    return { message: parsed.systemMessage, context: parsed.hookSpecificOutput.additionalContext, ms: Date.now() - started };
  };
  const statusOf = (message) => message.split("\n").filter(Boolean).at(-1);
  // A CHECKOUT BEHIND IS THE AGENT'S TO ACT ON, so its clause is read from the agent's ground line (DEC.DEVEX.AGENT.105).
  const groundOf = (context) => context.split("\n").find((line) => line.startsWith("Ground to act on")) ?? "";

  // A bare origin holding develop, a member cloned from it on a workstream's branch, and a second clone that
  // moves develop on by one commit: the member is one behind only once the session start has fetched.
  const root = fixture("fetch-behind", { ".spndevex/README.md": "state\n" });
  const origin = join(BASE, "fetch-behind-origin.git");
  const seed = join(BASE, "fetch-behind-seed");
  const member = join(root, "spn-x");
  const other = join(BASE, "fetch-behind-other");
  execFileSync("git", ["init", "-q", "--bare", "-b", "develop", origin]);
  execFileSync("git", ["init", "-q", "-b", "develop", seed]);
  writeFileSync(join(seed, "a.txt"), "a\n");
  git(seed, "add", "-A"); git(seed, "commit", "-q", "-m", "base");
  git(seed, "remote", "add", "origin", origin); git(seed, "push", "-q", "origin", "develop");
  execFileSync("git", ["clone", "-q", origin, member]);
  writeFileSync(join(member, "spn.devex.repo.json"), repo("APPS", { stack: "TS" }));
  git(member, "checkout", "-q", "-b", "feat/031-x");
  execFileSync("git", ["clone", "-q", origin, other]);
  writeFileSync(join(other, "b.txt"), "b\n");
  git(other, "add", "-A"); git(other, "commit", "-q", "-m", "ahead"); git(other, "push", "-q", "origin", "develop");
  const late = hookIn(root);
  says("[MKT.HOOKS.145] a member's branch behind origin/develop is named on the agent's ground line, after a fetch the window made",
    groundOf(late.context).includes("1 branch behind origin/develop, rebase before the next push: spn-x feat/031-x by 1")
      && !groundOf(late.context).includes("pull before reading the book"), groundOf(late.context));
  says("the status line stays counts, and the welcome is whole above it",
    statusOf(late.message) === "1 repo" && !late.message.includes("behind origin") && late.message.includes("🧭 We'll take things from the first idea"));
  git(member, "checkout", "-q", "develop");
  const onDevelop = groundOf(hookIn(root).context);
  says("[MKT.HOOKS.144] a member on develop one commit behind origin/develop is told how far, and to pull before reading the book",
    onDevelop.includes("1 member on develop behind origin/develop, pull before reading the book: spn-x by 1"), onDevelop);
  says("[MKT.HOOKS.144] and develop is never told to rebase", !onDevelop.includes("rebase"), onDevelop);
  git(member, "checkout", "-q", "-b", "main");
  says("another permanent branch says nothing, as today", !hookIn(root).context.includes("behind origin"));
  git(member, "checkout", "-q", "develop"); git(member, "pull", "-q", "--ff-only");
  says("[MKT.HOOKS.144] a develop that is current says nothing", !hookIn(root).context.includes("behind origin"));
  git(member, "checkout", "-q", "feat/031-x"); git(member, "config", "branch.feat/031-x.spnBase", "main");
  says("a branch whose git config records another base is measured from that base, which here is not behind",
    !hookIn(root).context.includes("behind origin"));

  // MANY BRANCHES BEHIND: a worktree set holds a member per worktree, so the late list grows with the workspace.
  // The rebase sentence is said once, the three most behind are named, and the rest are a count and the command.
  const crowded = fixture("fetch-behind-many", { ".spndevex/README.md": "state\n" });
  const crowdedNames = [];
  for (let at = 1; at <= 16; at += 1) {
    const name = `spn-a-rather-long-member-name-${String(at).padStart(2, "0")}`;
    crowdedNames.push(name);
    execFileSync("git", ["clone", "-q", origin, join(crowded, name)]);
    writeFileSync(join(crowded, name, "spn.devex.repo.json"), repo("APPS", { stack: "TS" }));
    writeFileSync(join(crowded, name, "CONCEPT.md"), "# concept\n");
    git(join(crowded, name), "checkout", "-q", "-b", `feat/0${at}-a-rather-long-workstream-subject`, "HEAD~1");
  }
  const crowdedHook = hookIn(crowded);
  const lateMany = groundOf(crowdedHook.context);
  says("sixteen branches behind say the rebase once, name three, and count the rest with the command that lists them",
    lateMany.includes("16 branches behind origin/develop, rebase before the next push: ")
      && (lateMany.match(/rebase before the next push/g) ?? []).length === 1
      && crowdedNames.filter((name) => lateMany.includes(`${name} `)).length === 3
      && lateMany.includes(" and 13 more, listed by `spnutils workspace status`"), lateMany);
  says(`and that workspace's session-start output stays inline, under ${SESSION_START_CEILING} characters (${crowdedHook.context.length})`,
    crowdedHook.context.length <= SESSION_START_CEILING);

  // THE FETCH'S BUDGET: a remote that never answers costs the window five seconds and no more.
  const slow = fixture("fetch-slow", { ".spndevex/README.md": "state\n" });
  mkdirSync(join(slow, "spn-slow"), { recursive: true });
  execFileSync("git", ["init", "-q", "-b", "feat/x", join(slow, "spn-slow")]);
  git(join(slow, "spn-slow"), "remote", "add", "origin", "ssh://example.invalid/x.git");
  writeFileSync(join(slow, "spn-slow", "spn.devex.repo.json"), repo("APPS", { stack: "TS" }));
  const waited = hookIn(slow, { GIT_SSH_COMMAND: "sh -c 'sleep 30' sh" });
  says("a remote that never answers is given up on within the five-second budget, and the window still opens",
    waited.ms < 9000 && waited.ms >= 4000 && waited.message.includes("🧭 We'll take things from the first idea"), `${waited.ms} ms`);
  // THE WINDOW-START WORK ITSELF (map, facts, welcome forms, presence) stays a small share of the budget: no remote, no wait.
  const bare = fixture("start-share", { ".spndevex/README.md": "state\n", "spn-a/spn.devex.repo.json": repo("APPS", { stack: "TS" }) });
  orient(bare, bare);
  const began = performance.now();
  for (let at = 0; at < 5; at += 1) orient(bare, bare);
  const share = (performance.now() - began) / 5;
  // A FIFTH OF THE FIVE-SECOND BUDGET, NOT A FIGURE FROM AN IDLE MACHINE. The bound was 300 ms, which a quiet laptop meets by
  // far and a machine running a release's five suites beside two builds does not, so the whole-set run failed on load
  // alone (12-29, 0.187.0-local) while every single run passed.
  says("the window-start work on its own takes a small share of the budget (under a fifth of it on a fixture workspace)", share < 1000, `${Math.round(share)} ms`);
  const parallel = fixture("fetch-parallel", { ".spndevex/README.md": "state\n" });
  for (const name of ["spn-a", "spn-b", "spn-c"]) {
    mkdirSync(join(parallel, name), { recursive: true });
    execFileSync("git", ["init", "-q", "-b", "feat/x", join(parallel, name)]);
    git(join(parallel, name), "remote", "add", "origin", "ssh://example.invalid/x.git");
    writeFileSync(join(parallel, name, "spn.devex.repo.json"), repo("APPS", { stack: "TS" }));
  }
  const together = hookIn(parallel, { GIT_SSH_COMMAND: "sh -c 'sleep 30' sh" });
  says("three members that never answer cost one budget, not three: the fetches run in parallel", together.ms < 9000, `${together.ms} ms`);

  // THE SIZE: the session start stays under the harness's inline ceiling. Past the soft line it still loads whole,
  // and the run names the size so a new text's reason is asked for (RULE.DEVEX.AGENT.105).
  const sized = (what, context) => {
    if (context.length > SESSION_START_NOTE)
      console.log(`        note: ${what} session start is ${context.length} characters, past ${SESSION_START_NOTE}: say why the new text earns its place`);
    return context.length <= SESSION_START_CEILING;
  };
  if (IN_WORKSPACE) {
    const real = hookIn(WORKSPACE);
    console.log(`        session-start additionalContext of this workspace: ${real.context.length} characters`);
    says(`the session-start output stays inline, under ${SESSION_START_CEILING} characters (${real.context.length})`, sized("this workspace's", real.context));
  }
  const big = hookIn(fixture("size-ordinary", {
    ".spndevex/migrations.jsonl": `${JSON.stringify({ plugin: "spn-devex", id: "001", version: "0.40.0", at: "2026-10-18T10:20+05:30", by: "t", how: "nothing to do" })}\n`,
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    [`.spndevex/${WORKSTREAMS}/open/042-widget-pricing/arcs/N1/state.json`]: "{}\n",
  }));
  says(`a fixture workspace's session-start output stays inline (${big.context.length} characters)`, sized("a fixture workspace's", big.context));
  // SEVERAL OPEN WORKSTREAMS: the listing grows with every folder, and the text still stays under the line.
  const crowd = {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-web-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
  };
  for (let at = 1; at <= 12; at += 1) {
    const name = `${String(40 + at).padStart(3, "0")}-a-long-workstream-subject-number-${at}`;
    crowd[`.spndevex/${WORKSTREAMS}/open/${name}/arcs/N001/state.json`] = "{}\n";
    crowd[`.spndevex/${WORKSTREAMS}/open/${name}/approach.html`] = "<h1>x</h1>\n";
  }
  for (let at = 1; at <= 4; at += 1) crowd[`.spndevex/${WORKSTREAMS}/backlog/${String(60 + at).padStart(3, "0")}-waiting-subject-${at}/approach.html`] = "<h1>x</h1>\n";
  const many = hookIn(fixture("size-many-workstreams", crowd));
  says(`a workspace with twelve open workstreams still opens inline (${many.context.length} characters)`, sized("a twelve-workstream", many.context));
  // THE PRIORITY ORDER: past the ceiling the router goes first, then the debug lines, and the head never goes.
  const head = "H".repeat(6000);
  const fitted = fitSessionStart(head, [
    { text: "D".repeat(1500), rank: 2, readAt: "`refs/commands.md`" },
    { text: "R".repeat(1800), rank: 3, readAt: "`refs/devex/agent/way.md`" },
    { text: "S".repeat(1500), rank: 1, readAt: "the short rules" },
  ]);
  says("past the ceiling the router is left out first and named, and the head, the debug lines and the short rules stay",
    fitted.startsWith(head) && !fitted.includes("R") && fitted.includes("D".repeat(1500)) && fitted.includes("S".repeat(1500))
      && fitted.includes("read on asking: `refs/devex/agent/way.md`") && fitted.length <= SESSION_START_CEILING);
  const tight = fitSessionStart(head, [
    { text: "D".repeat(2500), rank: 2, readAt: "`refs/commands.md`" },
    { text: "R".repeat(1800), rank: 3, readAt: "`refs/devex/agent/way.md`" },
    { text: "S".repeat(1500), rank: 1, readAt: "the short rules" },
  ]);
  // THE LINE NAMING WHAT WENT COUNTS: a start that fits only without that line leaves one more part out.
  const edge = fitSessionStart("H".repeat(SESSION_START_CEILING - 1000), [
    { text: "D".repeat(500), rank: 2, readAt: "`refs/commands.md`" },
    { text: "R".repeat(1000), rank: 3, readAt: "`refs/devex/agent/way.md`" },
  ]);
  says("the start with its left-out line stays under the ceiling", edge.length <= SESSION_START_CEILING, String(edge.length));
  says("and when that is not enough the debug lines go next, the short rules last",
    !tight.includes("R") && !tight.includes("D") && tight.includes("S".repeat(1500)) && tight.includes("`refs/devex/agent/way.md` · `refs/commands.md`"));
  says("and still carries the welcome lead and the status line in its first 2,000 bytes",
    Buffer.byteLength(many.context.slice(0, many.context.indexOf(" workstream")), "utf8") < 2000 && many.context.includes("12 workstreams open"), many.context.slice(0, 600));
  says("known-bad: the ground and the way's principles are not carried",
    !big.context.includes("### Repositories") && !big.context.includes("Start from what the thing is for"));

  // THE DEBUG GROUP'S COMMANDS: the block is rendered from the same command tree as `refs/commands.md`, and with
  // the short rules an ordinary start is past the ceiling, so the block is the first left out (036 N010, Q11 A).
  const { commandsRef } = await import("../../../../src/scripts/cli.ts");
  const treeDebug = (await commandsRef()).split("\n").filter((one) => one.startsWith("spn-devex debug "));
  const shown = big.context.split("\n").filter((one) => one.startsWith("spn-devex debug "));
  says(`the command tree renders the thirteen debug commands, ${treeDebug.length} lines`,
    treeDebug.length === 13 && treeDebug.every((one) => /^spn-devex debug \w+ \w+/.test(one)), treeDebug.join("\n"));
  says(`past the ceiling an ordinary start leaves the debug lines out first, ${shown.length} lines`,
    shown.length === 0 && big.context.length <= SESSION_START_CEILING + 200);
  says("and names `refs/commands.md` as read on asking",
    /Left out to stay inline, read on asking: [^\n]*`refs\/commands\.md`/.test(big.context), big.context.slice(-400));
  says("and no other command line is carried", !big.context.includes("spn-devex workstream ") && !big.context.includes("spn-devex docs "));
}

// ── the session start names each running go: its parts running, held and ready, and the next step (036 N009) ──
console.log("\n=== orientation — the running go at the session start");
{
  const says = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const part = (id, state, entry) => ({ id, repo: "spn-x", work: "CODE", entries: [entry], tests: [], minutes: null, measuredFrom: null,
    waitsOn: [], model: "opus", signature: "abc12345", state });
  const plan = (parts) => `${JSON.stringify({ schemaVersion: 1, lead: "N001", scope: ["N001"], writtenAt: "2026-10-31T00:00:00Z", parts }, null, 2)}\n`;
  const member = {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true } }),
  };
  const going = (name, count, parts) => {
    const files = { ...member };
    for (let at = 0; at < count; at += 1) {
      const ws = `.spndevex/${WORKSTREAMS}/open/${String(50 + at).padStart(3, "0")}-probe-${at}`;
      files[`${ws}/arcs/N001/state.json`] = "{}\n";
      files[`${ws}/arcs/N001/go.json`] = plan(parts);
    }
    return fixture(name, files);
  };
  const orientAt = (root) => orient(root, root);
  const [, context] = orientAt(going("go-running", 1, [part("code-spn-x-1", "running", "N001/E1"), part("code-spn-x-2", "held", "N001/E2"),
    part("code-spn-x-3", "ready", "N001/E3"), part("docs-spn-x-1", "landed", "N001/E4")]));
  says("[MKT.HOOKS.304] the session start names the running go, its parts running, held and ready, and the next step",
    context.includes("Go 050-probe-0/N001: running code-spn-x-1 · held code-spn-x-2 · ready code-spn-x-3. Next: derive the plan again"), context.slice(-1200));
  const [, landed] = orientAt(going("go-landed", 1, [part("code-spn-x-1", "landed", "N001/E1")]));
  says("[MKT.HOOKS.304] a go whose every part landed is not named", !landed.includes("Go 050-probe-0"));
  const [, many] = orientAt(going("go-many", 6, [part("code-spn-x-1", "ready", "N001/E1")]));
  const goes = many.split("\n").filter((line) => line.startsWith("Go "));
  says("[MKT.HOOKS.304] six gos stay inside the session start's limit: three named, the rest counted",
    goes.length === 3 && many.includes("And 3 more running") && many.length <= SESSION_START_CEILING, `${goes.length} · ${many.length}`);
}

// ── the chat blocks are in context at every start and after a compaction (RULE.DEVEX.AGENT.260) ──
console.log("\n=== orientation — the chat blocks, at every start and after a compaction");
{
  const says = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const hooks = JSON.parse(readFileSync(`${HOOKS}/src/hooks/hooks.json`, "utf8")).hooks.SessionStart;
  const entry = hooks.find((one) => one.hooks.some((hook) => hook.command.includes("--chat-blocks")));
  for (const source of ["startup", "resume", "clear", "compact"])
    says(`[RULE.DEVEX.AGENT.260] a ${source} runs the chat blocks`, !!entry && new RegExp(`^(?:${entry.matcher})$`).test(source));
  const out = execFileSync("node", [`${HOOKS}/src/scripts/events/orientation.ts`, "--chat-blocks"], { input: JSON.stringify({ source: "compact" }), encoding: "utf8", env: { ...process.env, SPN_TELEMETRY: "off" } });
  const { hookEventName, additionalContext } = JSON.parse(out).hookSpecificOutput;
  says("[RULE.DEVEX.AGENT.260] what lands is the list of blocks", hookEventName === "SessionStart" && additionalContext.startsWith("# Chat blocks")
    && ["`tree` fence", "`diff` tree", "checklist", "text mockup", "card:", "`shell` fence", "Contract, inline (chat only"].every((word) => additionalContext.includes(word)), additionalContext);
  says("it stays short and far under one hook's ceiling", additionalContext.split("\n").length <= 45 && additionalContext.length < 3_500, `${additionalContext.split("\n").length} lines, ${additionalContext.length}`);
}

// ── after a compaction the window is told where it stands (RULE.DEVEX.WORKSPACE.813, .814) ──
console.log("\n=== orientation — after a compaction, where the window stands");
{
  const says = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 900)}`}`); };
  const entry = JSON.parse(readFileSync(`${HOOKS}/src/hooks/hooks.json`, "utf8")).hooks.SessionStart.find((one) => one.hooks.some((hook) => hook.command.includes("--after-compact")));
  says("[RULE.DEVEX.WORKSPACE.813] it runs after a compaction and on no other start", !!entry && entry.matcher === "compact");
  const run = (root, session) => {
    const out = execFileSync("node", [`${HOOKS}/src/scripts/events/orientation.ts`, "--after-compact"], { input: JSON.stringify({ cwd: root, session_id: session, source: "compact" }), encoding: "utf8", cwd: root, env: { ...process.env, SPN_TELEMETRY: "off" } });
    return out.trim() ? JSON.parse(out).hookSpecificOutput.additionalContext : "";
  };
  const quiet = (text) => !/👋|Welcome|status line|Your first reply|what are we building/i.test(text) && text.length <= AFTER_COMPACT_CEILING;

  const record = (type, one) => [`devex/data/datasets/spn-workstreams/records/workstreams-${type}/${one.id}.json`, JSON.stringify({ isActive: true, ...one })];
  const decision = (id, over) => record("decision", { id, workstreamId: "54", kind: "QUESTION", status: "ANSWERED", title: `decision ${id}`, words: "w", answer: "w", decidedAt: "2026-12-31T10:00:00Z", deliverableIds: [], noWork: null, ...over });
  const records = fixture("compact-records", Object.fromEntries([
    ["devex/spn.devex.repo.json", JSON.stringify({ mtype: "DEVEX" })],
    record("workstream", { id: "54", number: 54, name: "Apps review", status: "OPEN", owner: "ana" }),
    record("order", { id: "54-O1", changeId: "1", order: 1, title: "fix the menu", repo: "r", status: "PLANNED", dependsOn: [], steps: [{ text: "write it", kind: "WRITE", status: "TODO" }], ledger: [] }),
    decision("1", { status: "OPEN", title: "which menu", answer: null }),
    ...Array.from({ length: 14 }, (_, at) => decision(String(at + 2), { noWork: "a way of working", answer: `keep it short, direction ${at + 2}, ${"word ".repeat(30)}` })),
  ]));
  const fromRecords = run(records, "c1");
  says("[RULE.DEVEX.WORKSPACE.813] records: the workstream, the todo list, the rule to read it, the open question and the standing directions", ["54 Apps review", "54-O1", "RULE.DEVEX.WORKSPACE.813", "which menu", "Standing directions for 54"].every((word) => fromRecords.includes(word)), fromRecords);
  says("records: no greeting, and under its ceiling", quiet(fromRecords), `${fromRecords.length}\n${fromRecords}`);

  const ws = `.spndevex/${WORKSTREAMS}/open/050-probe`;
  const old = fixture("compact-old", {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    [`${ws}/arcs/N001/state.json`]: "{}\n",
    [`${ws}/questions.jsonl`]: `${JSON.stringify({ id: "q7", status: "OPEN", title: "which port" })}\n`,
    [`${ws}/notes/N001/work/handover.md`]: "## Standing directions\n\n- \"run at full speed\"\n",
  });
  bindNamed(old, "c2", "050-probe", "prompt");
  const fromOld = run(old, "c2");
  says("[RULE.DEVEX.WORKSPACE.783] the older format: the workstream this window works on, its question and its standing direction", ["050-probe", "Q7 which port", "run at full speed"].every((word) => fromOld.includes(word)) && quiet(fromOld), fromOld);
  says("a window with no workstream is told nothing", run(old, "c3") === "");
}

// ── the whole welcome for every new window; a compaction or a resume is the status line and the one Go line (036 N011, N018) ──
console.log("\n=== orientation — the short welcome, and the whole one for every new window");
{
  const says = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const part = (id, state, entry) => ({ id, repo: "spn-x", work: "CODE", entries: [entry], tests: [], minutes: null, measuredFrom: null,
    waitsOn: [], model: "opus", signature: "abc12345", state });
  const plan = (parts) => `${JSON.stringify({ schemaVersion: 1, lead: "N001", scope: ["N001"], writtenAt: "2026-10-31T00:00:00Z", parts }, null, 2)}\n`;
  const files = {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true } }),
  };
  for (let at = 0; at < 3; at += 1) {
    const ws = `.spndevex/${WORKSTREAMS}/open/${String(50 + at).padStart(3, "0")}-probe-${at}`;
    files[`${ws}/arcs/N001/state.json`] = "{}\n";
    files[`${ws}/arcs/N001/go.json`] = plan([part("code-spn-x-1", "ready", "N001/E1")]);
  }
  const root = fixture("welcome-day", files);
  const start = (session, source) => {
    const out = execFileSync("node", [`${HOOKS}/src/scripts/events/orientation.ts`, "--stdin"], {
      input: JSON.stringify({ cwd: root, session_id: session, ...(source ? { source } : {}) }), encoding: "utf8", cwd: root, env: { ...process.env, SPN_TELEMETRY: "off" }, maxBuffer: 16 * 1024 * 1024 });
    const parsed = JSON.parse(out);
    return { message: parsed.systemMessage, context: parsed.hookSpecificOutput.additionalContext };
  };
  const first = start("w1", "startup"), again = start("w2", "startup"), cleared = start("w3", "clear"), bare = start("w4");
  const second = start("w5", "compact"), resumed = start("w6", "resume");
  const whole = (r) => r.message.startsWith("# 👋 Welcome back") && r.context.startsWith(`${WELCOME_LEAD}\n\n`);
  says("[MKT.HOOKS.326] a start carries the whole welcome", whole(first), first.message);
  says("[MKT.HOOKS.326] a second start the same day gets the whole welcome too", whole(again), again.message);
  says("[MKT.HOOKS.326] a clear gets the whole welcome", whole(cleared), cleared.message);
  says("[MKT.HOOKS.326] a start with no source gets the whole welcome", whole(bare), bare.message);
  says("[MKT.HOOKS.326] a compact is the status line alone, with no lead asking for the welcome",
    !second.message.includes("DevEx agent") && !second.message.includes("Welcome") && second.message.trim().split("\n").length === 1 && /\b1 repo\b/.test(second.message)
    && !second.context.startsWith(WELCOME_LEAD) && second.context.startsWith(`${SHORT_LEAD}\n\n`), second.message);
  says("[MKT.HOOKS.326] a resume is the status line alone, with no lead asking for the welcome",
    !resumed.message.includes("DevEx agent") && resumed.message.trim().split("\n").length === 1 && !resumed.context.startsWith(WELCOME_LEAD), resumed.message);
  says("[MKT.HOOKS.326] the short lead no longer says the welcome was shown today", !SHORT_LEAD.includes("today"), SHORT_LEAD);
  says("[MKT.HOOKS.326] and its context opens on the status line, not the welcome's order",
    second.context.includes(second.message) && !second.context.startsWith(WELCOME_LEAD), second.context.slice(0, 300));
  const goes = second.context.split("\n").filter((line) => line.startsWith("Go "));
  says("[MKT.HOOKS.326] it carries one Go line, the rest counted", goes.length === 1 && second.context.includes("And 2 more running"), goes.join(" | "));
  says("[MKT.HOOKS.326] the whole start still names three", first.context.split("\n").filter((line) => line.startsWith("Go ")).length === 3);
  // The short start is shorter than the whole one in what it writes itself: its lead, its status line and its lines, up to the note. The parts
  // below the note (the commands, the router, the short rules) are the same in both and are fitted to the ceiling, so the whole start, which
  // has the welcome above them, is the one that leaves a part out to stay inline; measured whole, the short start can be the longer, and
  // that is the ceiling doing its work, not the short start growing.
  const own = (r) => r.context.indexOf("\n---\nThe ground is read on asking");
  says("[MKT.HOOKS.326] the short start is shorter than the whole one in what it writes itself, up to the note", own(second) > 0 && own(second) < own(first), `${own(second)} vs ${own(first)}`);
  says("[MKT.HOOKS.326] and both stay inside the ceiling, the short one with no welcome body", second.context.length <= SESSION_START_CEILING && first.context.length <= SESSION_START_CEILING && !second.context.includes("Welcome back"), `${second.context.length} vs ${first.context.length}`);
  const noted = (session) => { try { return JSON.parse(readFileSync(join(root, ".spndevex", ".debug", "sessions", session, "window.json"), "utf8")).welcome; } catch { return null; } };
  says("[MKT.HOOKS.342] a start writes welcome whole into the window's note", noted("w1") === "whole" && noted("w2") === "whole" && noted("w3") === "whole", String(noted("w1")));
  says("[MKT.HOOKS.342] a compact and a resume write short", noted("w5") === "short" && noted("w6") === "short", `${noted("w5")} ${noted("w6")}`);
  const mark = join(root, ".spndevex", ".debug", "workspace", "welcome.json");
  says("[MKT.HOOKS.326] no start writes welcome.json", !existsSync(mark));
  const hand = run("node", [`${HOOKS}/src/scripts/events/orientation.ts`, root], root);
  says("[MKT.HOOKS.326] a hand run shows the whole welcome and records nothing", hand.includes("Welcome back") && !existsSync(mark), hand.slice(0, 200));
}

// ── the developer's clock: one line under the status line of a whole welcome (041 N009) ──
console.log("\n=== orientation — the clock line under the status line");
{
  const { utimesSync } = await import("node:fs");
  const says = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const files = {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true } }),
  };
  const developer = { timezone: "Asia/Kolkata", usualHours: { from: "10:30", to: "04:00" } };
  const clockRoot = (name, node = developer) => fixture(name, { ...files, ...(node ? { ".spndevex/state.json": JSON.stringify({ workspace: { name: "w" }, workstreams: { lastNumber: 1 }, developer: node }) } : {}) });
  const at = (stamp) => Date.parse(stamp);
  const lineAt = (root, stamp) => { const [message, context] = orient(root, root, true, at(stamp)); return { message, context }; };
  const base = (r) => r.message.split("\n").filter(Boolean);
  const late = lineAt(clockRoot("clock-late"), "2026-11-18T02:00:00+05:30");
  says("[MKT.HOOKS.517] clock line: at 02:00 for the developer it names the hour and calls it a late one, under the status line", base(late).at(-1) === "It's 2 a.m. for you, a late one." && /\b1 repo\b/.test(base(late).at(-2)), late.message.slice(-300));
  const morning = lineAt(clockRoot("clock-morning"), "2026-11-18T11:00:00+05:30");
  says("[MKT.HOOKS.517] clock line: at 11:00 it is Morning with the developer's name left out where none is known", /^Morning\.?,?/.test(base(morning).at(-1)) || /^Morning, \w+\.$/.test(base(morning).at(-1)), base(morning).at(-1));
  const noon = lineAt(clockRoot("clock-noon"), "2026-11-18T14:00:00+05:30");
  says("[MKT.HOOKS.517] clock line: at 14:00 it is Afternoon", /^Afternoon/.test(base(noon).at(-1)), base(noon).at(-1));
  const evening = lineAt(clockRoot("clock-evening"), "2026-11-18T20:00:00+05:30");
  says("[MKT.HOOKS.517] clock line: at 20:00 it is Evening", /^Evening/.test(base(evening).at(-1)), base(evening).at(-1));
  says("[MKT.HOOKS.517] clock line: the hour is read in the developer's timezone, not the machine's: 02:00 India is 20:30 UTC the day before",
    base(lineAt(clockRoot("clock-tz"), "2026-11-17T20:30:00Z")).at(-1) === "It's 2 a.m. for you, a late one.");
  const none = lineAt(clockRoot("clock-none", null), "2026-11-18T02:00:00+05:30");
  says("[MKT.HOOKS.517] clock line: with no developer node the welcome is as before, with no clock line", !base(none).some((line) => /a late one|^Morning|^Afternoon|^Evening|Welcome back\. You/.test(line)), none.message.slice(-200));
  says("[MKT.HOOKS.517] clock line: the welcome's heading and fixed lines are unchanged beside it", late.message.includes("I'm your DevEx agent") && late.message.includes("🧭 We'll take things from the first idea") && late.context.startsWith(`${WELCOME_LEAD}\n\n`));
  const away = clockRoot("clock-away");
  const stamp = join(away, ".spndevex", ".debug", "sessions", "old", "prompt.at");
  mkdirSync(join(stamp, ".."), { recursive: true }); writeFileSync(stamp, "x");
  utimesSync(stamp, at("2026-11-17T23:40:00+05:30") / 1000, at("2026-11-17T23:40:00+05:30") / 1000);
  const back = lineAt(away, "2026-11-18T11:00:00+05:30");
  says("[MKT.HOOKS.517] clock line: after a night away (6 hours or more) it welcomes the developer back and names when they left",
    base(back).at(-1) === "Welcome back. You've been away since 23:40.", base(back).at(-1));
  says("[MKT.HOOKS.517] clock line: after a night away the agent's context asks for the catch-up list: what landed, what is running, what needs the developer", /what landed ✅, what is running ⏳, what needs the developer ❓/.test(back.context));
  says("clock line: the catch-up is not asked on an ordinary start", !/what landed ✅/.test(late.context));
  says(`clock line: the session start stays inline, under ${SESSION_START_CEILING} characters (${back.context.length})`, back.context.length <= SESSION_START_CEILING);
  const [shortMessage] = orient(clockRoot("clock-short"), clockRoot("clock-short"), false, at("2026-11-18T02:00:00+05:30"));
  says("[MKT.HOOKS.517] clock line: a compaction or a resume keeps the status line alone", shortMessage.trim().split("\n").length === 1);
}

// ── the session start shows a parked suggestion that changes how the developer works (032 N003) ──
console.log("\n=== orientation — parked suggestions that change how you work");
{
  const says = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const suggestion = (id, title, state, extra = {}) => JSON.stringify({ v: 1, id, title, state, preview: null, words: null, ...extra });
  const rooted = (name, records) => fixture(name, {
    "spn-app-ts/spn.devex.repo.json": repo("APPS", { stack: "TS" }),
    "spn-app-ts/CONCEPT.md": "# concept\n",
    "spn-app-ts/.claude/settings.json": JSON.stringify({ enabledPlugins: { "spn-devex@saasplane": true } }),
    [`.spndevex/${WORKSTREAMS}/open/037-probe/arcs/N001/state.json`]: "{}\n",
    [`.spndevex/${WORKSTREAMS}/open/037-probe/suggestions.jsonl`]: records.join("\n") + "\n",
  });
  const [, marked] = orient(...Array(2).fill(rooted("parked-marked", [
    suggestion("s8", "show parked work at the start", "parked", { changesWork: true }),
    suggestion("s9", "parked but changes nothing for you", "parked"),
    suggestion("s10", "marked and then decided", "decided", { changesWork: true }),
  ])));
  const shown = marked.split("\n").filter((line) => line.startsWith("Parked, changes your work"));
  says("[MKT.HOOKS.500] (RULE.DEVEX.WORKSPACE.503) the start adds one line for a suggestion parked with the mark, with its workstream, number and title",
    shown.length === 1 && shown[0].includes("037 S8") && shown[0].includes("show parked work at the start"), shown.join(" | "));
  says("[MKT.HOOKS.500] a parked suggestion without the mark and a marked one no longer parked are not shown", !marked.includes("S9") && !marked.includes("S10"));
  const [, many] = orient(...Array(2).fill(rooted("parked-many", Array.from({ length: 40 }, (_, at) =>
    suggestion(`s${at + 1}`, `a change to how you work, number ${at + 1} ${"x".repeat(200)}`, "parked", { changesWork: true })))));
  says("[MKT.HOOKS.500] forty marked suggestions stay inside the start's ceiling: three named, the rest counted",
    many.split("\n").filter((line) => line.startsWith("Parked, changes your work")).length === 3 && many.includes("And 37 more parked") && many.length <= SESSION_START_CEILING, String(many.length));
  const [, none] = orient(...Array(2).fill(rooted("parked-none", [suggestion("s1", "only raised", "raised", { changesWork: true })])));
  says("[MKT.HOOKS.500] with nothing parked the start says nothing of it", !none.includes("Parked, changes your work"));
}

console.log(failed ? `\n  ${failed} FAILED` : `\n  all ${n} passed`);
process.exit(failed ? 1 : 0);
