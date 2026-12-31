import { PLUGIN } from "../../../helpers/harness.mjs";
// `pretooluse` — the dispatcher. Its job is not to decide anything itself but to make sure every
// check's verdict SURVIVES, which is exactly what the Python one failed at.
//
// So the known-bad set here is one refusal per check routed through the chain, plus the two the
// Python dropped on the floor, plus the generated-file guard it absorbed from a shell script.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { workspace } from "../../../helpers/fixture.mjs";
import { ARCS, DEVEX_WORKSTREAMS, DOCS, SEAT, capabilitiesDir, docsOf, workstreamsDir } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { linesFor } from "../../../../../plugin-support-lib/src/lib/page-styles.ts";

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const TRAILER = "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>";
const PR_LINE = "🤖 Generated with [Claude Code]";
const HOOKS = PLUGIN;
const SCRIPTS = resolve(HOOKS, "scripts");
const EVENTS = resolve(HOOKS, "src", "scripts", "events");

// An arc's data as the `workstream` commands keep it: `state.json` at `status`, and `log.jsonl` holding the
// developer's go where `go` says so (RULE.DEVEX.WORKSPACE.278) — the state `confirmed` reads.
function arcFiles(status, go) {
  // RUNNING is worked out from the steps, never stored: an arc that runs stores the developer's DECIDED, and a step runs.
  const data = { schemaVersion: 2, arc: "N001", subject: "probe", title: "the probe", goal: null, status: status === "RUNNING" ? "DECIDED" : status, reason: null,
    preview: "preview.html", rows: [{ id: "1", parent: "N001", title: "probe", kind: "change", state: status === "RUNNING" ? "running" : "waiting" }] };
  const lines = [{ at: "2026-09-29T10:00+05:30", kind: "opened", row: null, note: "opened as PROPOSED" },
    ...(go ? [{ at: "2026-09-29T10:05+05:30", kind: "status", row: null, note: "PROPOSED → DECIDED · the developer: 'go'" },
              { at: "2026-09-29T10:06+05:30", kind: "status", row: null, note: "DECIDED → RUNNING · row 1 running" }] : [])];
  return { [join("N001", "state.json")]: `${JSON.stringify(data)}\n`,
           [join("N001", "log.jsonl")]: lines.map((line) => JSON.stringify(line)).join("\n") + "\n" };
}
const arcAt = (workstream, status, go) => Object.fromEntries(Object.entries(arcFiles(status, go))
  .map(([file, body]) => [join(DEVEX_WORKSTREAMS, "open", workstream, ARCS, file), body]));

// EVERY PROBE SITS IN A TEMPORARY WORKSPACE. A probe path is the target of a simulated tool call,
// never a file the suite reads, so a neutral repository, `probe-repo`, stands in for any member
// repository. The workspace holds one open workstream whose arc holds the developer's go, which is
// the state an ordinary write into a member repository expects.
const WORKSPACE = realpathSync(mkdtempSync(join(tmpdir(), "pretooluse-probe-")));
process.on("exit", () => rmSync(WORKSPACE, { recursive: true, force: true }));
const PROBE_REPO = join(WORKSPACE, "probe-repo");
{
  const arcs = join(workstreamsDir(WORKSPACE, "open"), "041-probe", ARCS);
  for (const [file, body] of Object.entries(arcFiles("RUNNING", true))) {
    mkdirSync(join(arcs, file, ".."), { recursive: true });
    writeFileSync(join(arcs, file), body);
  }
}

// THE PARITY ARM IS THE INCUMBENT, AND THE INCUMBENT IS GOING AWAY. Until the plugin reinstall
// deletes `hooks/scripts/`, every case runs both implementations and requires them to agree. After
// that the Python is not there to run, and each case still asserts what the port itself must decide
// — which is the half that outlives the port.
const hasPython = (name) => existsSync(resolve(SCRIPTS, name));

function verdict(out) {
  if (!out) return ["silent", ""];
  try {
    const parsed = JSON.parse(out.split("\n").filter(Boolean).at(-1));
    const specific = parsed.hookSpecificOutput ?? {};
    const text = specific.permissionDecisionReason ?? specific.additionalContext ?? parsed.systemMessage ?? "";
    return [specific.permissionDecision === "deny" ? "deny" : "note", text];
  } catch { return ["unparsable", out.slice(0, 200)]; }
}

function run(cmd, args, payload, cwd) {
  try { return verdict(execFileSync(cmd, args, { input: JSON.stringify(payload), encoding: "utf8", cwd }).trim()); }
  catch (e) { return ["error", String(e.stderr ?? e.message).slice(0, 300)]; }
}

let n = 0, failed = 0;
function one(label, payload, expect, { says, cwd = `${WORKSPACE}`, parity = true, why = "" } = {}) {
  n += 1;
  const [ts, tsWhy] = run("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], payload, cwd);
  const [py] = hasPython("pretooluse.py") ? run("python3", [`${SCRIPTS}/pretooluse.py`], payload, cwd) : [null];
  const saysOk = !says || tsWhy.toLowerCase().includes(says.toLowerCase());
  // The page-template check advises on any source page it reads, and advice is not what a case that expects silence is about.
  const adviceOnly = expect === "silent" && ts === "note" && tsWhy.startsWith("This page departs from its template");
  const ok = (ts === expect || adviceOnly) && saysOk && (py === null || !parity || ts === py || adviceOnly);
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}\n        expect ${expect} · ts ${ts} · py ${py}${says ? ` · names "${says}" ${saysOk}` : ""}${parity ? "" : ` (parity waived: ${why})`}`);
  if (!ok) console.log(`        ts said: ${tsWhy.slice(0, 340)}`);
}

console.log("\n=== pretooluse — every check still reaches the turn through the chain");

// KNOWN-BAD, one per check.
one("[MKT.HOOKS.380] saasplane-env's refusal survives the chain",
  { tool_name: "Bash", tool_input: { command: "cat ~/.spnenv" } }, "deny", { says: "workspace env show" });


// The case is that doc-check's finding reaches the dispatcher at all. It rode a long sentence until
// 2026-09-19, when the book retired the length measure; cardinality is a live rule and serves the
// same purpose. A case whose fixture stops being a finding goes green while proving nothing.
one("doc-check's finding survives the chain",
  { tool_name: "Write", tool_input: {
    file_path: join(capabilitiesDir(docsOf(PROBE_REPO)), "01-devex", "04-workspace", "04-docs", "probe.md"),
    content: "# A chapter\n\nYou will find five decisions here. You read each one and you move on.\n" } },
  "note", { says: "cardinality-in-prose" });

one("the generated-file guard, folded in from the shell script",
  { tool_name: "Write", tool_input: { file_path: join(PROBE_REPO, "src", "contract", "validators", "thing.ts"), content: "x" } },
  "deny", { says: "generated Zod validator" });

const PAGE = ".spndevex/workstreams/open/041-improvements/notes/N009/preview.html";
one("[RULE.DEVEX.WORKSPACE.523] [MKT.HOOKS.516] a shell command that writes a workstream page is refused, and sent to Write or Edit",
  { tool_name: "Bash", tool_input: { command: `cat > ${PAGE} <<'EOF'\n<h2>Overview</h2>\nEOF` } },
  "deny", { says: "write it with Write or Edit, so the page checks run", parity: false, why: "the Python never read a page written through the shell" });
one("[MKT.HOOKS.516] a script that opens a workstream page and writes it is refused the same way",
  { tool_name: "Bash", tool_input: { command: `python3 -c "open('${PAGE}', 'a').write('<li>x</li>')"` } },
  "deny", { says: "write it with Write or Edit, so the page checks run", parity: false, why: "the Python never read a page written through the shell" });
one("[MKT.HOOKS.516] a shell write of a sample page is left alone: a sample is the work's own file",
  { tool_name: "Bash", tool_input: { command: "cat > .spndevex/workstreams/open/041-improvements/notes/N009/samples/one.html <<'EOF'\n<p>x</p>\nEOF" } },
  "silent", { parity: false, why: "a case of the new check only" });

one("generated build output is refused too",
  { tool_name: "Write", tool_input: { file_path: join(PROBE_REPO, "dist", "generated", "thing.ts"), content: "x" } },
  "deny", { says: "generated build output" });

// ONCE FOR A FILE IN A WINDOW (RULE.DEVEX.AGENT.092): the same doc finding about one file is said once
// to a window with a session id, a second file is said, and a second window hears it again.
function onceForAFile(shown) {
  const session = `t-once-${process.pid}-${Date.now()}`;
  const ask = (name, id) => shown({ tool_name: "Write", session_id: id, tool_input: {
    file_path: join(capabilitiesDir(docsOf(PROBE_REPO)), "01-devex", "04-workspace", "04-docs", name),
    content: "# A chapter\n\nYou will find five decisions here. You read each one and you move on.\n" } })[1];
  const first = ask("probe.md", session), second = ask("probe.md", session);
  const otherFile = ask("probe-two.md", session), otherWindow = ask("probe.md", `${session}-b`);
  return [
    ["a doc finding is said the first time", Boolean(first)],
    ["the same finding about the same file is not said again", second === undefined],
    ["the same finding about another file is said", Boolean(otherFile)],
    ["another window hears it", Boolean(otherWindow)],
  ];
}

{
  // WHO A LINE IS FOR (RULE.DEVEX.AGENT.092). `systemMessage` is the developer's pane: advice never
  // reaches it, and a refusal does.
  const shown = (payload) => {
    const out = execFileSync("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`],
      { input: JSON.stringify(payload), encoding: "utf8", cwd: `${WORKSPACE}` }).trim();
    if (!out) return [undefined, undefined];
    const parsed = JSON.parse(out.split("\n").filter(Boolean).at(-1));
    return [parsed.systemMessage, parsed.hookSpecificOutput?.additionalContext];
  };
  const [adviceShown, adviceRead] = shown({ tool_name: "Write", tool_input: {
    file_path: join(capabilitiesDir(docsOf(PROBE_REPO)), "01-devex", "04-workspace", "04-docs", "probe.md"),
    content: "# A chapter\n\nYou will find five decisions here. You read each one and you move on.\n" } });
  const [refusalShown] = shown({ tool_name: "Write",
    tool_input: { file_path: join(PROBE_REPO, "dist", "generated", "thing.ts"), content: "x" } });
  for (const [label, ok] of [
    ["advice reaches the agent", Boolean(adviceRead)],
    ["advice is not shown to the developer", adviceShown === undefined],
    ["a refusal is shown to the developer", Boolean(refusalShown)],
    ...onceForAFile(shown),
  ]) {
    n += 1;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}`);
  }
}

{
  // split-plan's close gate, through the chain.
  const root = workspace("dispatch-close", {
    [join(DEVEX_WORKSTREAMS, "open", "001-a-subject", "a-subject-approach.html")]:
      `${linesFor("1.0.0").stylesheet}<div class="sds-eyebrow">Workstream 001 &middot; closed</div><section id="s3"><table>
        <thead><tr><th>What</th><th>Scope</th><th>State</th></tr></thead>
        <tbody><tr><td>a</td><td>spn-foundation</td><td></td></tr></tbody></table></section>`,
    [join(DEVEX_WORKSTREAMS, "open", "001-a-subject", ARCS, "N001", "state.json")]: `${JSON.stringify({ schemaVersion: 2, arc: "N001",
      subject: "x", title: "x", status: "LANDED", reason: null, preview: "preview.html",
      rows: [{ id: "1", parent: "N001", title: "a", kind: "change", repo: "spn-foundation", state: "landed" }] })}\n`,
  });
  one("split-plan's close refusal survives the chain",
    { tool_name: "Bash", cwd: root, tool_input: { command: `mv ${DEVEX_WORKSTREAMS}/open/001-a-subject ${DEVEX_WORKSTREAMS}/closed/` } },
    "deny", { says: "row nobody decided", cwd: root });
}

{
  // F9 — the one the Python dropped on the floor every single time.
  const root = workspace("dispatch-confirmed", {
    ...arcAt("001-a-subject", "PROPOSED", false),
    "probe-repo/src/existing.ts": "export const x = 1;\n",
  });
  one("[MKT.HOOKS.100] F9: confirmed's refusal now reaches the turn",
    { tool_name: "Write", cwd: root, session_id: "d1", tool_input: { file_path: "probe-repo/src/probe.ts", content: "x" } },
    "deny", { says: "no open workstream records a go", cwd: root,
              parity: false, why: "the Python dispatcher discarded it — this is finding F9" });
}

{
  // arc-status: a go that quotes words the developer never typed, in this window's transcript or any log.
  const root = workspace("dispatch-arc-status", { ...arcAt("001-a-subject", "PROPOSED", false) });
  const transcript = join(root, "transcript.jsonl");
  writeFileSync(transcript, `${JSON.stringify({ type: "user", message: { content: "looks right, build it" } })}\n`);
  const edit = (note) => ({ tool_name: "Bash", cwd: root, session_id: "arc-status", transcript_path: transcript,
    tool_input: { command: `spn-devex workstream arc edit 001-a-subject/N001 --status DECIDED --note "the developer: '${note}'"` } });
  const waived = { parity: false, why: "the Python dispatcher never carried this check" };
  one("the window reads the `workstream` usage", { tool_name: "Bash", cwd: root, session_id: "arc-status", tool_input: { command: "spn-devex workstream" } },
    "silent", { cwd: root, ...waived });
  one("[MKT.HOOKS.102] arc-status's refusal survives the chain", edit("all good"), "deny", { says: "quotes 'all good'", cwd: root, ...waived });
  one("[MKT.HOOKS.102] a go quoting the developer's own words passes the chain", edit("looks right, build it"), "silent", { cwd: root, ...waived });
}

{
  // command-shape: each part is allowed on its own, and joined they would be sent for approval by their shape.
  const root = workspace("dispatch-command-shape", {
    ".claude/settings.json": `${JSON.stringify({ permissions: { allow: ["Bash(git status:*)", "Bash(ls:*)"], ask: ["Bash(git commit:*)"] } })}\n`,
  });
  const waived = { parity: false, why: "the Python dispatcher never carried this check" };
  one("[MKT.HOOKS.121] command-shape's refusal survives the chain",
    { tool_name: "Bash", cwd: root, tool_input: { command: `git status --short && git commit -m "x\n\n${TRAILER}" -- a.ts` } }, "deny", { says: "Run a write as a call of its own", cwd: root, ...waived });
  one("[MKT.HOOKS.121] one plain command passes the chain",
    { tool_name: "Bash", cwd: root, tool_input: { command: "git status --short" } }, "silent", { cwd: root, ...waived });
}

{
  // STEP 7 — the mirror nudge, reached through the chain. It is not a port, so there is nothing to
  // compare against: the Python dispatcher never carried it.
  const root = workspace("dispatch-mirror", {
    // The face lives once, in the repository's tree; the node's README is what reaches it.
    [join(capabilitiesDir(DOCS), "01-domain", "01-server", "README.md")]:
      "# Capabilities\n\n## Map\n\n| File | Governs | Carries | Status |\n| --- | --- | --- | --- |\n" +
      "| [app.md](app.md) | [`src/app/`](../../src/app) | the seams | \u2705 |\n",
    "pkg/README.md":
      `# pkg\n\nIts capability face is [the server layer](../${DOCS}/${SEAT.capabilities}/01-domain/01-server/README.md).\n`,
    "pkg/src/app/Service.ts": "export const x = 1;\n",
  });
  one("the mirror nudge reaches the turn through the dispatcher",
    { tool_name: "Edit", cwd: root, session_id: "m1",
      tool_input: { file_path: `${root}/pkg/src/app/Service.ts`, new_string: "export const x = 2;" } },
    "note", { says: "is the mirror of `src/app/`", cwd: root,
              parity: false, why: "step 7 is new work, and the Python dispatcher never carried it" });

  one("an edit under a src/ no mirror governs gets the work note and no mirror nudge",
    { tool_name: "Edit", cwd: root, session_id: "m2",
      tool_input: { file_path: `${root}/pkg/src/migrations/001.ts`, new_string: "x" } },
    "note", { says: "Work: server-data", cwd: root, parity: false, why: "the work note is new" });
}

{
  // COMMENT-CHECK REACHES THE TURN TOO, and it is the newest link in the chain — a check whose file
  // exists but which no dispatcher imports is a check that never fires, which is how a rule the book
  // names by name went three arcs with nothing behind it.
  one("a history word in a source write is refused through the dispatcher",
    { tool_name: "Write",
      tool_input: { file_path: join(PROBE_REPO, "packages", "pkg", "src", "app", "Session.ts"),
                    content: "/**\n * The live sessions. This used to be a regular expression.\n */\nexport const sessionsOf = (id) => id;\n" } },
    "deny", { says: "history word", parity: false, why: "the Python dispatcher never carried this check" });

  one("and a source write whose comments are right passes, with its kind's card",
    { tool_name: "Write",
      tool_input: { file_path: join(PROBE_REPO, "packages", "pkg", "src", "app", "Session.ts"),
                    content: "/**\n * Every session an identity holds, across devices.\n */\nexport const sessionsOf = (id) => id;\n" } },
    "note", { says: "File kind: server-support", parity: false, why: "the Python dispatcher never carried this check" });
}

console.log("\n=== pretooluse — a source edit waits while a test run for that repository is going");
{
  // The start file `lib/bash-timing.ts` writes before a timed command, written here by path: the
  // suites run with recording off, and the guard reads the folder whether recording is on or not.
  const root = workspace("dispatch-test-run", {
    ...arcAt("001-a-subject", "RUNNING", true),
    "spn-x/apps/api/src/a.ts": "export const x = 1;\n",
    "spn-x/docs/a.md": "# A\n",
  });
  const pending = join(root, ".spndevex", ".debug", "sessions", "s-run", "pending");
  mkdirSync(pending, { recursive: true });
  writeFileSync(join(pending, "toolu_run.json"), JSON.stringify({ at: Date.now() - 90_000, background: false,
    found: [{ repo: "spn-x", call: { program: "spnutils", group: "apps", action: "test" }, suite: true }] }));
  one("[MKT.HOOKS.31] the test-run refusal survives the chain, naming the run's program, group and action (never its arguments)",
    { tool_name: "Edit", cwd: root, tool_input: { file_path: join(root, "spn-x/apps/api/src/a.ts"), old_string: "1", new_string: "2" } },
    "deny", { says: "spnutils apps test", cwd: root, parity: false, why: "a new guard" });
  one("[MKT.HOOKS.32] a write outside src and tests passes the same chain",
    { tool_name: "Write", cwd: root, tool_input: { file_path: join(root, "spn-x/notes.txt"), content: "x" } },
    "silent", { cwd: root, parity: false, why: "a new guard" });
}

console.log("\n=== pretooluse — a push waits for a whole run of its tree, and a permanent branch takes no commit");
{
  const root = workspace("dispatch-push-tiers", {});
  const repo = join(root, "spn-x");
  mkdirSync(join(repo, "pkg", "src"), { recursive: true });
  writeFileSync(join(repo, "pkg", "spn.apps.kind.json"), JSON.stringify({ mtype: "SUPPORT_SERVER", name: "Pkg" }));
  writeFileSync(join(repo, "pkg", "package.json"), JSON.stringify({ name: "pkg", private: true }));
  writeFileSync(join(repo, "pkg", "src", "a.ts"), "export const a = 1;\n");
  writeFileSync(join(repo, "spn.devex.repo.json"), "{}\n");
  const git = (...args) => execFileSync("git", ["-C", repo, "-c", "user.name=t", "-c", "user.email=t@t", ...args], { stdio: "ignore" });
  git("init", "-q", "-b", "feat/001-x");
  git("add", "-A");
  git("commit", "-q", "-m", "base");
  git("update-ref", "refs/remotes/origin/develop", "HEAD");
  writeFileSync(join(repo, "pkg", "src", "a.ts"), "export const a = 2;\n");
  git("add", "-A");
  git("commit", "-q", "-m", "change");
  one("[MKT.HOOKS.64] the push refusal survives the chain, naming the command to run",
    { tool_name: "Bash", cwd: repo, tool_input: { command: "git push" } },
    "deny", { says: "spnutils apps test unit commit-unit pkg", cwd: root, parity: false, why: "a new guard" });
  one("[MKT.HOOKS.63] a Bash call that is not a push or a commit passes the same chain",
    { tool_name: "Bash", cwd: repo, tool_input: { command: "git status" } },
    "silent", { cwd: root, parity: false, why: "a new guard" });
  one("[MKT.HOOKS.70] a commit on the workstream's branch passes the same chain, with the commit note and no refusal",
    { tool_name: "Bash", cwd: repo, tool_input: { command: `git commit -m "x\n\n${TRAILER}" -- pkg/src/a.ts` } },
    "note", { says: "Work: commit-pr", cwd: root, parity: false, why: "a new guard" });
  git("checkout", "-q", "-b", "develop");
  one("[MKT.HOOKS.69] a commit on develop is refused by the chain, naming the pull request",
    { tool_name: "Bash", cwd: repo, tool_input: { command: `git commit -m "x\n\n${TRAILER}" -- pkg/src/a.ts` } },
    "deny", { says: "pull request", cwd: root, parity: false, why: "a new guard" });
}

console.log("\n=== pretooluse — a long foreground command is met with a note to run it in the background");
one("[MKT.HOOKS.53] `pnpm test` in the foreground gets a note through the chain",
  { tool_name: "Bash", tool_input: { command: "pnpm test" } }, "note",
  { says: "background shell", parity: false, why: "a new guard" });
one("[MKT.HOOKS.54] the same command with run_in_background:true passes the chain silently",
  { tool_name: "Bash", tool_input: { command: "pnpm test", run_in_background: true } }, "silent",
  { parity: false, why: "a new guard" });

console.log("\n=== pretooluse — a block `spnutils` writes is never edited by hand");
{
  // The two marker lines, as `managed-keys.ts` in `spn-support-ts` states them. Each is built here from
  // its parts, so this file holds no line that is a marker.
  const BEGIN = `<!-- spnutils:agent:${"begin"} -->`, END = `<!-- spnutils:agent:${"end"} -->`;
  const BLOCK = [BEGIN, "# CLAUDE.md — probe-repo", "The plugins carry every rule.", "@docs/README.md", END].join("\n");
  const OWN = "\n## Notes of my own\n\nA line a person wrote.\n";
  const managed = join(PROBE_REPO, "CLAUDE.md");
  mkdirSync(PROBE_REPO, { recursive: true });
  writeFileSync(managed, BLOCK + "\n" + OWN);
  const waived = { parity: false, why: "a new guard" };

  one("[MKT.HOOKS.33] an Edit whose old_string sits between the markers is refused, naming both commands",
    { tool_name: "Edit", tool_input: { file_path: managed, old_string: "The plugins carry every rule.", new_string: "The plugins carry most rules." } },
    "deny", { says: "spnutils workspace agent-sync", ...waived });
  one("[MKT.HOOKS.33] and the refusal names the repository's command too",
    { tool_name: "Edit", tool_input: { file_path: managed, old_string: "@docs/README.md", new_string: "@docs/OTHER.md" } },
    "deny", { says: "spnutils repo agent-sync", ...waived });
  one("[MKT.HOOKS.33] an Edit that takes out a marker line is refused",
    { tool_name: "Edit", tool_input: { file_path: managed, old_string: `${END}\n`, new_string: "" } },
    "deny", { says: "agent-sync", ...waived });
  one("[MKT.HOOKS.33] an Edit that starts below the block and reaches into it is refused",
    { tool_name: "Edit", tool_input: { file_path: managed, old_string: `@docs/README.md\n${END}\n\n## Notes of my own`, new_string: "## Notes" } },
    "deny", { says: "agent-sync", ...waived });
  one("[MKT.HOOKS.33] a Write whose text between the markers differs from the file on disk is refused",
    { tool_name: "Write", tool_input: { file_path: managed, content: BLOCK.replace("every rule", "no rule") + "\n" + OWN } },
    "deny", { says: "agent-sync", ...waived });
  one("[MKT.HOOKS.33] a Write that drops the block is refused",
    { tool_name: "Write", tool_input: { file_path: managed, content: OWN } },
    "deny", { says: "agent-sync", ...waived });

  one("[MKT.HOOKS.34] an Edit below the end marker passes",
    { tool_name: "Edit", tool_input: { file_path: managed, old_string: "A line a person wrote.", new_string: "A line a person changed." } },
    "note", { ...waived, says: "File kind: readme" });
  one("[MKT.HOOKS.34] a Write that keeps the block's bytes passes",
    { tool_name: "Write", tool_input: { file_path: managed, content: BLOCK + "\n\n## Other notes\n\nAnother line.\n" } },
    "note", { ...waived, says: "File kind: readme" });
  const plain = join(PROBE_REPO, "NOTES.txt");
  writeFileSync(plain, "one\ntwo\nthree\n");
  one("[MKT.HOOKS.34] an Edit of a file with no marker passes",
    { tool_name: "Edit", tool_input: { file_path: plain, old_string: "two", new_string: "2" } }, "silent", waived);
  // A file that names the markers inside a line, as source code and a plan do, holds no block.
  const quoting = join(PROBE_REPO, "markers.txt");
  writeFileSync(quoting, `const begin = '${BEGIN}';\nconst between = 1;\nconst end = '${END}';\n`);
  one("[MKT.HOOKS.34] a file that only quotes a marker inside a line holds no block",
    { tool_name: "Edit", tool_input: { file_path: quoting, old_string: "const between = 1;", new_string: "const between = 2;" } },
    "silent", waived);
  one("[MKT.HOOKS.34] a Write of a file that is not on disk yet passes",
    { tool_name: "Write", tool_input: { file_path: join(PROBE_REPO, "fresh.txt"), content: BLOCK } }, "silent", waived);
  one("[MKT.HOOKS.34] a Bash call that runs the command which writes the block is not judged by the agent-block guard",
    { tool_name: "Bash", tool_input: { command: "spnutils workspace agent-sync" } }, "note",
    { ...waived, says: "background shell" });
}

// UNTOUCHED — the ordinary calls that must stay silent and cheap.
one("an ordinary Bash call", { tool_name: "Bash", tool_input: { command: "git status --short" } }, "silent");
one("reading a source file", { tool_name: "Read", tool_input: { file_path: `${WORKSPACE}/CLAUDE.md` } }, "silent");
one("editing an ordinary source file",
  { tool_name: "Edit", tool_input: { file_path: join(PROBE_REPO, "src", "thing.ts"), new_string: "export const x = 2;" } }, "silent");
one("a malformed payload allows", {}, "silent");

console.log("\n=== 2l — a publish is met by a reminder (RULE.DEVEX.WORKSPACE.117), and refused for a page that loads its styles from outside (RULE.DEVEX.WORKSPACE.215)");

const APPROACH = join(WORKSPACE, ".spndevex", "workstreams", "open", "041-probe", "probe-approach.html");
one("2l: publishing an approach page reminds that nothing is published unless the developer asks",
  { tool_name: "Artifact", tool_input: { file_path: APPROACH, icon: "plan" } }, "note",
  { says: "unless the developer asks", parity: false, why: "a new check" });
one("2l: the reminder names the full path to hand over instead",
  { tool_name: "Artifact", tool_input: { action: "publish", file_path: APPROACH } }, "note",
  { says: APPROACH, parity: false, why: "a new check" });
one("2l: a publish of a report reminds too",
  { tool_name: "Artifact", tool_input: { file_path: join(PROBE_REPO, "docs", "artifacts", "reports", "coverage-report.html") } }, "note",
  { says: "RULE.DEVEX.WORKSPACE.117", parity: false, why: "a new check" });
one("2l: reading an artifact is not a publish, so it is silent",
  { tool_name: "Artifact", tool_input: { action: "read", url: "https://claude.ai/artifact/x" } }, "silent",
  { parity: false, why: "a new check" });
one("2l: listing artifacts is silent",
  { tool_name: "Artifact", tool_input: { action: "list" } }, "silent", { parity: false, why: "a new check" });
one("2l: an asset upload to a page already published is silent",
  { tool_name: "Artifact", tool_input: { url: "https://claude.ai/artifact/x", asset: true, file_path: "/tmp/a.png" } }, "silent",
  { parity: false, why: "a new check" });
{
  // KNOWN-BAD: a stored page, which loads its version's stylesheet and script from the shared address.
  const reports = join(PROBE_REPO, "docs", "artifacts", "reports");
  mkdirSync(reports, { recursive: true });
  const stored = join(reports, "tests-report.html");
  const BODY = `<header class="sds-masthead"><h1>Tests report</h1></header>\n<section id="s0"><p>You read it once.</p></section>\n`;
  writeFileSync(stored, `<!doctype html>\n${linesFor("1.0.0").stylesheet}\n${BODY}${linesFor("1.0.0").script}\n`);
  one("[MKT.HOOKS.46] known-bad: a publish of a page that links the shared address is refused through the chain",
    { tool_name: "Artifact", tool_input: { file_path: stored, icon: "chart" } }, "deny",
    { says: `spn-devex docs styles bundle ${stored}`, parity: false, why: "a new check" });
  one("[MKT.HOOKS.46] and the refusal names the copy to publish instead",
    { tool_name: "Artifact", tool_input: { action: "publish", file_path: stored } }, "deny",
    { says: join(reports, "tests-report.bundled.html"), parity: false, why: "a new check" });
  // UNTOUCHED: the bundled copy carries its styles and its script inside it.
  const bundled = join(reports, "tests-report.bundled.html");
  writeFileSync(bundled, `<!doctype html>\n<style>.sds-masthead{margin:0}</style>\n${BODY}<script>document.documentElement.classList.add("sds-has-script");</script>\n`);
  one("[MKT.HOOKS.46] untouched: the bundled copy is reminded and not refused",
    { tool_name: "Artifact", tool_input: { file_path: bundled } }, "note",
    { says: "unless the developer asks", parity: false, why: "a new check" });
}
{
  n += 1;
  const hooks = JSON.parse(readFileSync(resolve(HOOKS, "src", "hooks", "hooks.json"), "utf8"));
  const matchers = (hooks.hooks.PreToolUse ?? []).map((entry) => entry.matcher ?? "");
  const ok = matchers.some((matcher) => new RegExp(`^(?:${matcher})$`).test("Artifact"));
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  2l: hooks.json routes the Artifact tool through PreToolUse\n        matchers ${JSON.stringify(matchers)}`);
}

console.log("\n=== pretooluse — a launch of a helper agent names its model, and the order's");
{
  const orders = join(WORKSPACE, ".spndevex", "workstreams", "open", "041-probe", "notes", "N1", "orders");
  mkdirSync(orders, { recursive: true });
  writeFileSync(join(orders, "01-the-thing.md"), '---\nrow: "1"\nmodel: sonnet\n---\n# Order 1\n');
  const order = join(orders, "01-the-thing.md");
  const launch = (extra, tool = "Agent") => ({ tool_name: tool, session_id: "agent-model", cwd: WORKSPACE,
    tool_input: { description: "a helper", prompt: "Do the work.", ...extra } });
  const waived = { parity: false, why: "the Python has no Agent branch" };
  one("agent-model: a launch with no model runs, with the model filled in", launch({ subagent_type: "general-purpose" }), "note", waived);
  one("agent-model: the same under the name Task", launch({}, "Task"), "note", waived);
  one("agent-model: a fork is refused", launch({ subagent_type: "fork", model: "sonnet" }), "deny", { says: "fork", ...waived });
  one("agent-model: an order saying sonnet, launched on sonnet, is allowed",
    launch({ model: "sonnet", prompt: `Carry out the order at ${order} exactly.` }), "silent", waived);
  one("agent-model: a full model name in the same family is allowed",
    launch({ model: "claude-sonnet-5-5", prompt: `Carry out the order at ${order} exactly.` }), "silent", waived);
  one("agent-model: a prompt naming no order, with a model, is allowed", launch({ model: "haiku" }), "silent", waived);
  // A LAUNCH WITH NO MODEL TAKES THE ORDER'S `model:` LINE: the hook puts it in the call rather than refusing it.
  const raw = (payload) => {
    const out = execFileSync("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], { input: JSON.stringify(payload), encoding: "utf8", cwd: WORKSPACE }).trim();
    return out ? JSON.parse(out.split("\n").filter(Boolean).at(-1)).hookSpecificOutput ?? {} : {};
  };
  const sideOrders = join(WORKSPACE, ".spndevex", "workstreams", "open", "041-probe", "notes");
  mkdirSync(join(sideOrders, "ideate", "orders"), { recursive: true });
  mkdirSync(join(sideOrders, "follow-ups", "orders"), { recursive: true });
  writeFileSync(join(sideOrders, "ideate", "orders", "01-the-thing.md"), '---\nmodel: sonnet\n---\n# Order\n');
  writeFileSync(join(sideOrders, "follow-ups", "orders", "01-the-thing.md"), '---\nmodel: sonnet\n---\n# Order\n');
  const sided = [join(sideOrders, "ideate", "orders", "01-the-thing.md"), join(sideOrders, "follow-ups", "orders", "01-the-thing.md")]
    .map((path) => raw(launch({ subagent_type: "general-purpose", prompt: `Carry out the order at ${path} exactly.` })));
  const taken = raw(launch({ subagent_type: "general-purpose", prompt: `Carry out the order at ${order} exactly.` }));
  const mismatched = raw(launch({ model: "opus", prompt: `Carry out the order at ${order} exactly.` }));
  for (const [label, ok] of [
    ["[MKT.HOOKS.325] agent-model: a launch of an order with no model is not refused", taken.permissionDecision !== "deny"],
    ["[MKT.HOOKS.325] agent-model: it takes the order's model: line", taken.updatedInput?.model === "sonnet"],
    ["[MKT.HOOKS.325] agent-model: and keeps the rest of the call", taken.updatedInput?.subagent_type === "general-purpose" && String(taken.updatedInput?.prompt).includes(order)],
    ["[MKT.HOOKS.325] agent-model: an order saying sonnet, launched on opus, is allowed with the order's model", mismatched.permissionDecision === "allow" && mismatched.updatedInput?.model === "sonnet"],
    ["[MKT.HOOKS.325] agent-model: the mismatch is told, naming the order's model", /sonnet/.test(mismatched.additionalContext ?? "")],
    ["[MKT.HOOKS.325] agent-model: a launch that names a model is left as it is", raw(launch({ model: "sonnet", prompt: `Carry out the order at ${order} exactly.` })).updatedInput === undefined],
    ["[MKT.HOOKS.325] agent-model: Q33 an order under notes/ideate/ is read as an order, and its model is taken", sided[0].updatedInput?.model === "sonnet" && sided[0].permissionDecision !== "deny"],
    ["[MKT.HOOKS.325] agent-model: Q33 an order under notes/follow-ups/ is read as an order, and its model is taken", sided[1].updatedInput?.model === "sonnet" && sided[1].permissionDecision !== "deny"],
  ]) { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `\n        ${JSON.stringify(taken)}`}`); }
}

console.log("\n=== pretooluse — usage-first is unwired: the first write of a command group is not refused for its shape");
{
  const root = workspace("dispatch-no-usage-first", { ...arcAt("001-a-subject", "PROPOSED", false) });
  const waived = { parity: false, why: "the Python dispatcher never carried this check" };
  one("[MKT.HOOKS.325] a first `workstream` write, with no usage read before it, is not refused",
    { tool_name: "Bash", cwd: root, session_id: "no-usage-first", tool_input: { command: "spn-devex workstream arc edit 001-a-subject/N001 --title x" } },
    "silent", { cwd: root, ...waived });
  one("[MKT.HOOKS.325] nor a first `spnutils` write of another group",
    { tool_name: "Bash", cwd: root, session_id: "no-usage-first-2", tool_input: { command: "spnutils workspace status" } },
    "silent", { cwd: root, ...waived });
}

console.log("\n=== pretooluse — a launch of an order is read through its row to the sheet's entries");
{
  const base = join(WORKSPACE, ".spndevex", "workstreams", "open", "041-probe");
  const arc = (name, rows, sheet) => {
    mkdirSync(join(base, "arcs", name), { recursive: true });
    mkdirSync(join(base, "notes", name, "orders"), { recursive: true });
    writeFileSync(join(base, "arcs", name, "state.json"), JSON.stringify({ schemaVersion: 2, arc: name, subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows }));
    if (sheet) writeFileSync(join(base, "arcs", name, "sheet.json"), JSON.stringify(sheet));
  };
  const row = (id, altitude, entries) => ({ id, parent: "N002", title: `r${id}`, kind: "change", work: altitude, repo: "probe-repo", state: "ready", ...(entries ? { entries } : {}) });
  const entry = { id: "E1", op: "edit", file: "probe-repo:a.ts", what: "x", decidedBy: [], facts: ["f1"], then: [], rules: [], callers: [], tiers: {}, docs: [], book: [] };
  const sheet = { schemaVersion: 1, releaseChain: [], dependsOn: [], stack: null, entries: [entry] };
  arc("N002", [row("1", "CODE", ["E1", "E6"]), row("2", "CODE"), row("3", "DOCS"), row("4", "CODE", ["E1"])], sheet);
  arc("N003", [{ ...row("1", "CODE"), parent: "N003" }], null);
  const order = (name, text, arcName = "N002") => { const path = join(base, "notes", arcName, "orders", name); writeFileSync(path, text); return path; };
  const launch = (path) => ({ tool_name: "Agent", session_id: "order-entries", cwd: WORKSPACE, tool_input: { description: "a", model: "sonnet", prompt: `Carry out the order at ${path} exactly.` } });
  const waived = { parity: false, why: "the Python has no Agent branch" };
  one("order-entries: a row naming an entry the sheet does not hold is denied", launch(order("1.md", '---\nrow: "1"\nmodel: sonnet\n---\n')), "deny", { says: "E6, which arcs/N002/sheet.json does not hold", ...waived });
  one("order-entries: a CODE row of a sheet arc naming no entry is denied", launch(order("2.md", '---\nrow: "2"\nmodel: sonnet\n---\n')), "deny", { says: "names no entry", ...waived });
  one("order-entries: a docs row with no entry is not judged", launch(order("3.md", '---\nrow: "3"\nmodel: sonnet\n---\n')), "silent", waived);
  one("order-entries: a row whose entries the sheet holds is allowed", launch(order("4.md", '---\nrow: "4"\nmodel: sonnet\n---\n')), "silent", waived);
  one("order-entries: an arc with no sheet is judged as today", launch(order("1.md", '---\nrow: "1"\nmodel: sonnet\n---\n', "N003")), "silent", waived);
  one("order-entries: an order with no row is not judged", launch(order("5.md", "---\nmodel: sonnet\n---\n")), "silent", waived);
  one("order-entries: an order that cannot be read is not judged", launch(join(base, "notes", "N002", "orders", "9.md")), "silent", waived);
}

console.log("\n=== pretooluse — a helper is launched only from a part of the go's plan");
{
  const { entryHash } = await import("../../../../src/scripts/lib/go-plan.ts");
  const base = join(WORKSPACE, ".spndevex", "workstreams", "open", "042-go-probe");
  const entry = (id, what = "x") => ({ id, op: "edit", file: "probe-repo:a.ts", what, decidedBy: [], facts: ["f1"], then: [], rules: [], callers: [], tiers: {}, docs: [], book: [] });
  const E1 = entry("E1"), E2 = entry("E2"), E3 = entry("E3");
  mkdirSync(join(base, "arcs", "N004"), { recursive: true });
  mkdirSync(join(base, "notes", "N004", "orders"), { recursive: true });
  writeFileSync(join(base, "arcs", "N004", "state.json"), JSON.stringify({ schemaVersion: 2, arc: "N004", subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows: [] }));
  // E3 is written again after the plan, so the part that holds it no longer matches its signature.
  writeFileSync(join(base, "arcs", "N004", "sheet.json"), JSON.stringify({ schemaVersion: 1, releaseChain: [], dependsOn: [], stack: null, entries: [E1, E2, entry("E3", "changed")] }));
  const part = (n, held, state) => ({ id: `code-probe-repo-${n}`, repo: "probe-repo", work: "CODE", entries: [`N004/${held.id}`], tests: [], minutes: null,
    measuredFrom: null, waitsOn: [], model: "sonnet", signature: entryHash(held), state });
  const goFile = join(base, "arcs", "N004", "go.json");
  writeFileSync(goFile, JSON.stringify({ schemaVersion: 1, lead: "N004", scope: ["N004"], writtenAt: "2026-10-31T09:00+05:30",
    parts: [part(1, E1, "ready"), part(2, E2, "held"), part(3, E3, "ready")] }));
  const brief = (name, front) => { const path = join(base, "notes", "N004", "orders", name); writeFileSync(path, `---\n${front}\nmodel: sonnet\n---\n# Part\n`); return path; };
  const launch = (path) => ({ tool_name: "Agent", session_id: "launch", cwd: WORKSPACE, tool_input: { description: "a", model: "sonnet", prompt: `Carry out the order at ${path} exactly.` } });
  const waived = { parity: false, why: "the Python has no Agent branch" };
  one("[MKT.HOOKS.300] an order with no go, in a workstream whose go has a plan, is refused",
    launch(brief("8c.md", 'row: "8"')), "deny", { says: "orders/8c.md belongs to N004, and 042's go for N004 (lead N004) has a plan", ...waived });
  mkdirSync(join(base, "arcs", "N005"), { recursive: true });
  mkdirSync(join(base, "notes", "N005", "orders"), { recursive: true });
  writeFileSync(join(base, "arcs", "N005", "state.json"), JSON.stringify({ schemaVersion: 2, arc: "N005", subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows: [] }));
  const early = join(base, "notes", "N005", "orders", "sheet-order.md");
  writeFileSync(early, "---\nrow: \"1\"\nmodel: sonnet\n---\n# Sheet\n");
  one("[MKT.HOOKS.415] a sheet or preview order for an arc with no go yet is let through, though another arc keeps a go.json", launch(early), "silent", waived);
  one("[MKT.HOOKS.300] a part the plan does not hold is refused",
    launch(brief("code-probe-repo-9.md", 'go: "N004"\npart: "code-probe-repo-9"')), "deny", { says: "holds no part code-probe-repo-9", ...waived });
  one("[MKT.HOOKS.303] a held part is refused",
    launch(brief("code-probe-repo-2.md", 'go: "N004"\npart: "code-probe-repo-2"')), "deny", { says: "code-probe-repo-2 is held", ...waived });
  one("[MKT.HOOKS.303] a part whose entries changed since the plan is refused, naming them",
    launch(brief("code-probe-repo-3.md", 'go: "N004"\npart: "code-probe-repo-3"')), "deny", { says: "N004/E3 changed after 042's plan was written", ...waived });
  one("[MKT.HOOKS.302] a ready part is launched",
    launch(brief("code-probe-repo-1.md", 'go: "N004"\npart: "code-probe-repo-1"')), "silent", waived);
  const states = Object.fromEntries(JSON.parse(readFileSync(goFile, "utf8")).parts.map((one) => [one.id, one.state]));
  const marked = states["code-probe-repo-1"] === "running" && states["code-probe-repo-2"] === "held" && states["code-probe-repo-3"] === "ready";
  n += 1;
  if (!marked) failed += 1;
  console.log(`  ${marked ? "PASS" : "FAIL"}  [MKT.HOOKS.302] and the launched part is marked running, the others as they were\n        ${JSON.stringify(states)}`);

  // AN ORDER THAT NAMES NO `go:` OR `part:` IS READ THROUGH ITS `entries:` LINE to the part of the plan that holds them (E2225).
  const G1 = entry("E1"), G2 = entry("E2"), G3 = entry("E3");
  mkdirSync(join(base, "arcs", "N006"), { recursive: true });
  mkdirSync(join(base, "notes", "N006", "orders"), { recursive: true });
  writeFileSync(join(base, "arcs", "N006", "state.json"), JSON.stringify({ schemaVersion: 2, arc: "N006", subject: "probe", title: "t", goal: null, status: "DECIDED", reason: null, preview: "preview.html", rows: [] }));
  writeFileSync(join(base, "arcs", "N006", "sheet.json"), JSON.stringify({ schemaVersion: 1, releaseChain: [], dependsOn: [], stack: null, entries: [G1, G2, G3] }));
  const together = { id: "code-probe-repo-pair", repo: "probe-repo", work: "CODE", entries: ["N006/E1", "N006/E2"], tests: [], minutes: null,
    measuredFrom: null, waitsOn: [], model: "sonnet", signature: `${entryHash(G1)}.${entryHash(G2)}`, state: "ready" };
  const alone = { id: "code-probe-repo-single", repo: "probe-repo", work: "CODE", entries: ["N006/E3"], tests: [], minutes: null,
    measuredFrom: null, waitsOn: [], model: "sonnet", signature: entryHash(G3), state: "ready" };
  const entriesGo = join(base, "arcs", "N006", "go.json");
  writeFileSync(entriesGo, JSON.stringify({ schemaVersion: 1, lead: "N006", scope: ["N006"], writtenAt: "2026-10-31T09:00+05:30", parts: [together, alone] }));
  const briefOf = (name, front) => { const path = join(base, "notes", "N006", "orders", name); writeFileSync(path, `---\n${front}\nmodel: sonnet\n---\n# Part\n`); return path; };
  const partStates = () => Object.fromEntries(JSON.parse(readFileSync(entriesGo, "utf8")).parts.map((one) => [one.id, one.state]));
  one("[MKT.HOOKS.502] an order with no go or part, whose entries all sit in one ready part, is allowed with the 'Launched from part' note",
    launch(briefOf("by-entries.md", 'entries: ["N006/E1", "N006/E2"]')), "note", { says: "Launched from part code-probe-repo-pair of N006", ...waived });
  const byEntries = partStates();
  const running = byEntries["code-probe-repo-pair"] === "running" && byEntries["code-probe-repo-single"] === "ready";
  n += 1;
  if (!running) failed += 1;
  console.log(`  ${running ? "PASS" : "FAIL"}  [MKT.HOOKS.502] and that part is marked running, the other as it was\n        ${JSON.stringify(byEntries)}`);
  one("[MKT.HOOKS.502] an order whose entries no part holds is refused with the plan has no part for this pass",
    launch(briefOf("no-part.md", 'entries: ["N006/E1", "N006/E3"]')), "deny", { says: "the plan has no part for this pass", ...waived });
  one("[MKT.HOOKS.502] an order whose entries are not in the sheet at all is refused the same way",
    launch(briefOf("unknown.md", 'entries: ["N006/E9"]')), "deny", { says: "carries entries no part of 042's go holds (N006/E9)", ...waived });
  one("[MKT.HOOKS.502] an order naming go and part is judged as before: its part is launched with no note",
    launch(briefOf("named.md", 'go: "N006"\npart: "code-probe-repo-single"\nentries: ["N006/E1"]')), "silent", waived);
  one("[MKT.HOOKS.502] an order naming only a part is refused as before",
    launch(briefOf("half.md", 'part: "code-probe-repo-single"')), "deny", { says: "A helper is briefed from a part", ...waived });
}

console.log("\n=== pretooluse — an order asks for no screenshot unless the developer asked to see a look");
{
  const orders = join(WORKSPACE, ".spndevex", "workstreams", "open", "041-probe", "notes", "N1", "orders");
  mkdirSync(orders, { recursive: true });
  const write = (name, content, tool = "Write") => ({ tool_name: tool, session_id: "order-picture", cwd: WORKSPACE,
    tool_input: { file_path: join(orders, name), ...(tool === "Write" ? { content: `From order-template.md.\n${content}` } : { old_string: "x", new_string: content }) } });
  const waived = { parity: false, why: "the Python has no order-picture check" };
  one("order-picture: a step asking for screenshots is refused, naming the probe",
    write("03-look.md", "# Order\n\n1. Open the page and take a screenshot of the card.\n"), "deny", { says: "browser probe", ...waived });
  one("order-picture: a `.png` in a step is refused", write("03-look.md", "Save the result to card.png.\n"), "deny", { says: "277", ...waived });
  one("order-picture: a `.png` the step captures is refused",
    write("03-look.md", "1. Capture the card in dark as `card-dark.png`.\n"), "deny", { says: "277", ...waived });
  one("order-picture: an image file imported as media is allowed",
    write("16-feature.md", "1. Import `Welcome.page-tour-light.png` and `Welcome.page-tour-dark.png` from `SC/pages/start/` as the feature's media.\n"), "silent", waived);
  one("order-picture: a `.png` named as a file the page shows is allowed",
    write("16-feature.md", "The hero's media is `hero.png`, already in the repository.\n"), "silent", waived);
  one("order-picture: `page.screenshot` is refused under the name Edit too", write("03-look.md", "Run page.screenshot on it.\n", "Edit"), "deny", { says: "browser probe", ...waived });
  one("order-picture: a screenshot with the developer's ask cited is allowed",
    write("03-look.md", "The developer asked to see the card in dark.\n\n1. Take a screenshot of the card.\n"), "silent", waived);
  one("order-picture: a quoted ask with a time is allowed",
    write("03-look.md", 'The developer: "show me the card" 2026-10-19 17:10.\n\n1. Take a screenshot.\n'), "silent", waived);
  one("order-picture: a line saying never to take one is allowed", write("03-look.md", "Never take a screenshot; read the values.\n"), "silent", waived);
  one("order-picture: a Do not section naming screenshots is allowed", write("03-look.md", "## Do not\n\nTake any screenshot.\n"), "silent", waived);
  one("order-picture: an order that asks for values only is allowed", write("03-look.md", "1. Run `spn-devex browser probe <url> --select .card`.\n"), "silent", waived);
  one("order-picture: a report is not judged", write("03-look.report.md", "I took a screenshot.\n"), "silent", waived);
  one("order-picture: a file outside orders is not judged", { tool_name: "Write", session_id: "order-picture", cwd: WORKSPACE,
    tool_input: { file_path: join(WORKSPACE, "notes.md"), content: "take a screenshot\n" } }, "silent", waived);
}

console.log("\n=== pretooluse — a Skill call carries its skill's value and never its arguments (MKT.SCRIPTS.325, .330)");
{
  const { telemetryFolder, writeSwitch } = await import("../../../../../plugin-support-lib/src/lib/debug-store.ts");
  writeSwitch(WORKSPACE, "telemetry", true);
  const sub = (id, skill, args) => {
    try { execFileSync("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], { input: JSON.stringify({ tool_name: "Skill", session_id: id, cwd: WORKSPACE,
      tool_input: { skill, ...(args ? { args } : {}) } }), encoding: "utf8", cwd: WORKSPACE, env: { ...process.env, SPN_TELEMETRY: "on" } }); } catch { /* a refusal is not the point */ }
  };
  const mine = (id) => { try { return readFileSync(join(telemetryFolder(WORKSPACE), "hooks.jsonl"), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.session === id); } catch { return []; } };
  const bare = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  // A Skill call carries its skill onto the rows of the window's checks, its own and the later ones.
  const later = (id) => { try { execFileSync("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], { input: JSON.stringify({ tool_name: "Write", session_id: id, cwd: WORKSPACE,
    tool_input: { file_path: join(PROBE_REPO, "src", "contract", "validators", "thing.ts"), content: "x" } }), encoding: "utf8", cwd: WORKSPACE, env: { ...process.env, SPN_TELEMETRY: "on" } }); } catch { /* the refusal is the row */ } };
  sub("sk-1", "spn-devex:ideate", "SECRET-ARGUMENT-TEXT"); later("sk-1");
  sub("sk-2", "spn-devex:execute"); later("sk-2");
  sub("sk-3", "not-a-skill-we-ship"); later("sk-3");
  const [r1, r2, r3] = [mine("sk-1"), mine("sk-2"), mine("sk-3")];
  bare("[MKT.SCRIPTS.325] spn-devex:ideate with arguments carries skill DEVEX_IDEATE onto the window's rows", r1.length > 0 && r1.every((r) => r.skill === "DEVEX_IDEATE"), JSON.stringify(r1));
  bare("[MKT.SCRIPTS.330] the arguments are written nowhere", !readFileSync(join(telemetryFolder(WORKSPACE), "hooks.jsonl"), "utf8").includes("SECRET-ARGUMENT-TEXT"));
  bare("[MKT.SCRIPTS.325] spn-devex:execute carries skill DEVEX_EXECUTE", r2.length > 0 && r2.every((r) => r.skill === "DEVEX_EXECUTE"), JSON.stringify(r2));
  bare("[MKT.SCRIPTS.325] a skill the copy does not hold is null", r3.length > 0 && r3.every((r) => r.skill === null), JSON.stringify(r3));
}

console.log("\n=== pretooluse — the refusals of signature, runbook-form, shell-refusals, helper-template, dataset-cap and decided-anchor reach the turn (RULE.DEVEX.WORKSPACE.756, .776, .758, .554, .733, RULE.DEVEX.AGENT.100)");
{
  const C = "git " + "commit";
  const none = { parity: false, why: "a check the Python never held" };
  // A commit that names its path passes the commit-by-path refusal, so only the signature check can stop this one.
  one("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] signature's refusal survives the chain: a commit message with no trailer",
    { tool_name: "Bash", tool_input: { command: `${C} -m "feat: a" -- a.ts` } }, "deny", { says: "Co-Authored-By", ...none });
  one("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] a commit message that ends with the trailer is let through, with only the commit work note",
    { tool_name: "Bash", tool_input: { command: `${C} -m "feat: a\n\n${TRAILER}" -- a.ts` } }, "note", { says: "commit-pr", ...none });
  one("[MKT.HOOKS.602] [RULE.DEVEX.WORKSPACE.756] signature's refusal survives the chain: a pull request body without its closing line",
    { tool_name: "Bash", tool_input: { command: `spnutils repo pr open --base develop --title t --body "x"` } }, "deny", { says: "Generated with", ...none });
  one("[MKT.HOOKS.640] [RULE.DEVEX.WORKSPACE.776] runbook-form's refusal survives the chain: a merge with no number",
    { tool_name: "Bash", tool_input: { command: "spnutils repo pr merge --dry-run" } }, "deny", { says: "`<n>` is missing", ...none });
  one("[MKT.HOOKS.655] [RULE.DEVEX.FUNCTION.146] runbook-form's refusal survives the chain: a raw gh merge names the spnutils form",
    { tool_name: "Bash", tool_input: { command: "gh pr merge 602 --repo saasplane/x --merge --admin" } }, "deny", { says: "spnutils repo pr merge <n>", ...none });
  one("[MKT.HOOKS.655] [RULE.DEVEX.FUNCTION.146] and a raw aws call names spnutils infra",
    { tool_name: "Bash", tool_input: { command: "aws s3 ls" } }, "deny", { says: "`spnutils infra`", ...none });

  one("[MKT.HOOKS.620] [RULE.DEVEX.WORKSPACE.758] shell-refusals' refusal survives the chain: an in-place sed",
    { tool_name: "Bash", tool_input: { command: "sed " + "-i s/a/b/ src/a.ts" } }, "deny", { says: "editor tools", ...none });
  one("[MKT.HOOKS.620] [RULE.DEVEX.WORKSPACE.318] shell-refusals' refusal survives the chain: a script that holds a push, written with Write",
    { tool_name: "Write", tool_input: { file_path: join(PROBE_REPO, "scripts", "ship.sh"), content: "#!/bin/sh\ngit " + "push origin x\n" } }, "deny", { says: "inside a script", ...none });

  const ORDERS = join(workstreamsDir(WORKSPACE, "open"), "041-probe", "notes", "N001", "orders");
  one("[MKT.HOOKS.621] [RULE.DEVEX.WORKSPACE.554] helper-template's refusal survives the chain: an order's brief that names no template",
    { tool_name: "Write", tool_input: { file_path: join(ORDERS, "part.md"), content: "# Brief\n\nWrite the page.\n" } }, "deny", { says: "names no template", ...none });
  one("[MKT.HOOKS.621] [RULE.DEVEX.WORKSPACE.554] a brief that names its template passes the chain",
    { tool_name: "Write", tool_input: { file_path: join(ORDERS, "part.md"), content: "# Brief\n\ntemplate: order-template.md\n" } }, "silent", none);

  const SITE_PAGE = join(WORKSPACE, "data", "sites", "x", "records", "site-page", "p", "body.md");
  one("[MKT.HOOKS.622] [RULE.DEVEX.WORKSPACE.733] dataset-cap's refusal survives the chain: a site page that maps a dataset with no cap",
    { tool_name: "Write", tool_input: { file_path: SITE_PAGE, content: "## Orders\n\n::dataset{source=orders}\n" } }, "deny", { says: "no cap", ...none });
  one("[MKT.HOOKS.622] [RULE.DEVEX.WORKSPACE.733] the same section with a limit is let through, with only the file-kind note",
    { tool_name: "Write", tool_input: { file_path: SITE_PAGE, content: "## Orders\n\n::dataset{source=orders limit=12}\n" } }, "note", { says: "File kind: site-page", ...none });

  const DECIDED = "The structure was decided with the developer and is final.";
  one("[MKT.HOOKS.623] [RULE.DEVEX.AGENT.100] decided-anchor's refusal survives the chain: a helper launch whose prompt cites no decision",
    { tool_name: "Agent", tool_input: { subagent_type: "general-purpose", prompt: DECIDED } }, "deny", { says: "decided with the developer", ...none });
  one("[MKT.HOOKS.623] [RULE.DEVEX.AGENT.100] decided-anchor's refusal survives the chain: an order's brief written with the same claim",
    { tool_name: "Write", tool_input: { file_path: join(ORDERS, "part.md"), content: `# Brief\n\ntemplate: order-template.md\n\n${DECIDED}\n` } }, "deny", { says: "decided with the developer", ...none });
}

console.log("\n=== pretooluse — the chain's cost per call");
// ---------------------------------------------------------------- the root and the send-back line (036 N015 E23, E24)
{
  const { telemetryFolder, writeSwitch } = await import("../../../../../plugin-support-lib/src/lib/debug-store.ts");
  // A send-back is a CHECK row with verdict DENY in hooks.jsonl; no log of its own holds it.
  const sendbacks = () => { try { return readFileSync(join(telemetryFolder(WORKSPACE), "hooks.jsonl"), "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line)).filter((row) => row.mtype === "CHECK" && row.verdict === "DENY"); } catch { return []; } };
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const HOOK = `${HOOKS}/src/scripts/events/pretooluse.ts`;
  const call = (payload, cwd, env = {}) => {
    try { return execFileSync("node", [HOOK], { input: JSON.stringify(payload), encoding: "utf8", cwd, env: { ...process.env, SPN_TELEMETRY: "on", ...env } }).trim(); }
    catch (e) { return String(e.stderr ?? e.message); }
  };
  const generated = (id, cwd) => ({ tool_name: "Write", session_id: id, cwd, tool_input: { file_path: join(PROBE_REPO, "src", "contract", "validators", "thing.ts"), content: "x" } });
  writeSwitch(WORKSPACE, "telemetry", true);
  const before = sendbacks().length;
  const refused = call(generated("sb-pre-1", WORKSPACE), WORKSPACE);
  const lines = sendbacks().slice(before);
  check("[MKT.HOOKS.343] a refusal the hook says writes one CHECK row, verdict DENY, with the event and the check",
    refused.includes("deny") && lines.length === 1 && lines[0].event === "PRE_TOOL_USE" && lines[0].check === "generated-file"
      && lines[0].session === "sb-pre-1" && lines[0].v === 1 && lines[0].mtype === "CHECK" && !("finding" in lines[0]), `${refused.slice(0, 120)} · ${JSON.stringify(lines)}`);
  const mid = sendbacks().length;
  call({ tool_name: "Bash", session_id: "sb-pre-2", cwd: WORKSPACE, tool_input: { command: "git status --short" } }, WORKSPACE);
  check("[MKT.HOOKS.343] a call let through writes none", sendbacks().length === mid);
  const away = mkdtempSync(join(tmpdir(), "pretooluse-away-"));
  const outside = call(generated("sb-pre-3", away), away, { CLAUDE_PROJECT_DIR: WORKSPACE });
  check("[MKT.HOOKS.343] a refusal in a run outside the workspace, the project directory at it, lands its line in the workspace",
    outside.includes("deny") && sendbacks().slice(mid).some((line) => line.session === "sb-pre-3"), outside.slice(0, 160));
  rmSync(away, { recursive: true, force: true });
}

{
  // THE WORK NOTE (MKT.HOOKS.493 to .497): the map's row for what a call starts, once for each kind of work in a window, and never a refusal.
  console.log("\n=== the work note");
  const why = "the work note is new";
  const room = workspace("dispatch-work-note", { "packages/m/src/contract/states/job.ts": "export {};\n", "readme.txt": "x\n" });
  const preview = join(room, ".spndevex", "workstreams", "open", "041-probe", "notes", "N001", "preview.html");
  const at = { cwd: room };
  const skill = { tool_name: "Skill", session_id: "w493", cwd: room, tool_input: { skill: "spn-devex:ideate" } };
  one("[MKT.HOOKS.493] a skill opening gives the note of its kind of work, with the search to run", skill, "note", { says: "precedent find", parity: false, why, ...at });
  one("[MKT.HOOKS.496] the same skill opened again in the window gives none: a told row is told once", skill, "silent", { parity: false, why, ...at });
  const layered = { tool_name: "Write", session_id: "w494", cwd: room, tool_input: { file_path: preview,
    content: '<section id="s3"><h2>Proposed</h2><h3 id="s3-server" data-layer="server-contract">Server</h3><p>x</p></section>' } };
  one("[MKT.HOOKS.494] a write to a preview that draws a server contract gives the preview note and the server-contract note", layered, "note", { says: "Work: preview, server-contract", parity: false, why, ...at });
  const again = run("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], layered, room);
  n += 1;
  if (again[1].includes("Work:")) failed += 1;
  console.log(`  ${again[1].includes("Work:") ? "FAIL" : "PASS"}  [MKT.HOOKS.496] the second write carries no \`Work:\` line\n        ${again[1].slice(0, 120)}`);
  const widened = run("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], { ...layered, tool_input: { ...layered.tool_input, content: '<h3 data-layer="server-contract">a</h3><h3 data-layer="web-module">b</h3>' } }, room);
  n += 1;
  if (!widened[1].includes("Work: preview, web-module")) failed += 1;
  console.log(`  ${widened[1].includes("Work: preview, web-module") ? "PASS" : "FAIL"}  [MKT.HOOKS.494] a layer the preview did not draw before is told, and the row already told is not\n        ${widened[1].slice(0, 120)}`);
  one("[MKT.HOOKS.495] a commit gives the commit row", { tool_name: "Bash", session_id: "w495", cwd: room, tool_input: { command: `git commit -m "x\n\n${TRAILER}" -- a.ts` } }, "note", { says: "Work: commit-pr", parity: false, why, ...at });
  one("[MKT.HOOKS.495] and a pull request gives it too, in another window", { tool_name: "Bash", session_id: "w495b", cwd: room, tool_input: { command: `spnutils repo pr open --base develop --title x --body "x\n\n${PR_LINE}"` } }, "note", { says: "Work: commit-pr", parity: false, why, ...at });
  {
    // THE TOLD MARK clears after a compaction or a resume (E79): the session start continues the window and the note is said again.
    const sid = "w496r";
    const first = { tool_name: "Skill", session_id: sid, cwd: room, tool_input: { skill: "spn-devex:ideate" } };
    const said = (payload) => run("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], payload, room)[1].includes("Work:");
    const sequence = [said(first), said(first)];
    run("node", [`${HOOKS}/src/scripts/events/orientation.ts`, "--stdin"], { session_id: sid, cwd: room, source: "compact" }, room);
    sequence.push(said(first), said(first));
    n += 1;
    const right = sequence.join() === "true,false,true,false";
    if (!right) failed += 1;
    console.log(`  ${right ? "PASS" : "FAIL"}  [MKT.HOOKS.496] after a compaction the told note is told again, once: ${sequence.join(" ")}`);
  }
  one("[MKT.HOOKS.497] a write that opens no row gives no note", { tool_name: "Write", session_id: "w497", cwd: room, tool_input: { file_path: join(room, "readme.txt"), content: "x" } }, "silent", { parity: false, why, ...at });
  const contract = { tool_name: "Edit", session_id: "w497c", cwd: room, tool_input: { file_path: join(room, "packages", "m", "src", "contract", "states", "job.ts"), new_string: "isActive: CDTBoolean;" } };
  one("[MKT.HOOKS.494] a write under a contract's states folder opens the server-contract row", contract, "note", { says: "Work: server-contract", parity: false, why, ...at });
  const triggers = [{ ...skill, session_id: "d0" }, { ...layered, session_id: "d1" }, { ...skill, session_id: "d2", tool_input: { skill: "spn-apps:implement" } },
    { ...contract, session_id: "d3" }, { tool_name: "Bash", session_id: "d4", cwd: room, tool_input: { command: `git commit -m "x\n\n${TRAILER}" -- a.ts` } },
    { tool_name: "Bash", session_id: "d5", cwd: room, tool_input: { command: `spnutils repo pr open --base develop --title x --body "x\n\n${PR_LINE}"` } }, { ...skill, session_id: "d6", tool_input: { skill: "spn-apps:release" } }];
  const verdicts = triggers.map((payload) => run("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], payload, room));
  n += 1;
  const denied = verdicts.filter(([kind]) => kind === "deny");
  if (denied.length) failed += 1;
  console.log(`  ${denied.length ? "FAIL" : "PASS"}  [MKT.HOOKS.497] no trigger ever denies: ${triggers.length} triggers, ${verdicts.map(([kind]) => kind).join(" ")}\n        ${denied.map(([, said]) => said.slice(0, 200)).join(" | ")}`);
  n += 1;
  const sizes = verdicts.filter((_, index) => triggers[index].tool_name !== "Write").map(([, said]) => Buffer.byteLength(said));
  if (sizes.some((size) => size > 1800)) failed += 1;
  console.log(`  ${sizes.some((size) => size > 1800) ? "FAIL" : "PASS"}  [MKT.HOOKS.497] a note stays within its cap (1,800 bytes shared by a kind's card and the work note): ${sizes.join(", ")}`);
}

{
  const RUNS = 15;
  const median = (fn) => {
    const times = [];
    for (let i = 0; i < RUNS; i += 1) { const t0 = performance.now(); fn(); times.push(performance.now() - t0); }
    return times.sort((a, b) => a - b)[Math.floor(RUNS / 2)];
  };
  const cases = {
    "an ordinary Bash call": { tool_name: "Bash", tool_input: { command: "git status --short" } },
    "an edit to a source file": { tool_name: "Edit", tool_input: { file_path: join(PROBE_REPO, "src", "a.ts"), new_string: "x" } },
  };
  for (const [label, payload] of Object.entries(cases)) {
    const py = median(() => run("python3", [`${SCRIPTS}/pretooluse.py`], payload, `${WORKSPACE}`));
    const ts = median(() => run("node", [`${HOOKS}/src/scripts/events/pretooluse.ts`], payload, `${WORKSPACE}`));
    console.log(`  ${label.padEnd(26)} python3 ${py.toFixed(1).padStart(6)} ms   node ${ts.toFixed(1).padStart(6)} ms   (whole chain, start-up included)`);
  }
}

console.log(failed ? `\n  ${failed} FAILED` : `\n  all ${n} passed`);
process.exit(failed ? 1 : 0);
