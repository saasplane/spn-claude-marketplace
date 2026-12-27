import { PLUGIN } from "../../../helpers/harness.mjs";
// `closed` — the line a finished scope earns. The known-bad is every shape that must NOT produce a
// congratulation, because congratulating a move that closed nothing makes the one moment that speaks
// mean nothing.
//
// PARITY IS WAIVED ON THE ORDINARY CLOSE, and that is finding F10: the Python took the subject from
// the destination, so `mv <subject> closed/` landed on `closed` and it said nothing. Agreeing with it
// there would mean the fix did not land. One case below pins the spelling the Python DID handle, so
// the port is still held to it.
import { execFileSync } from "node:child_process";
import { workspace } from "../../../helpers/fixture.mjs";

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { WORKSTREAMS } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";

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


const page = (rows) => `<!doctype html>
<div class="eyebrow">Workstream 001 &middot; closed</div>
<section id="s3"><table>
  <thead><tr><th>What</th><th>Scope</th><th>State</th></tr></thead>
  <tbody>
${rows.map(([w, s, st]) => `    <tr><td>${w}</td><td>${s}</td><td>${st}</td></tr>`).join("\n")}
  </tbody>
</table></section>`;

function build(name, rows, where = "closed") {
  return workspace(name, {
    [`.spndevex/${WORKSTREAMS}/${where}/001-a-subject/a-subject-approach.html`]: page(rows),
    [`.spndevex/${WORKSTREAMS}/${where}/001-a-subject/arcs/N1-x.md`]: "# Arc\n\n## Log\n\n- **2026-09-18 — go.**\n",
    "spn-support-ts/src/a.ts": "export const a = 1;\n",
  });
}

const messageOf = (out) => {
  if (!out) return "";
  try { return JSON.parse(out.split("\n").filter(Boolean).at(-1)).systemMessage ?? ""; } catch { return out; }
};

function run(cmd, args, payload, cwd) {
  try { return messageOf(execFileSync(cmd, args, { input: JSON.stringify(payload), encoding: "utf8", cwd }).trim()); }
  catch (e) { return `ERROR ${String(e.stderr ?? e.message).slice(0, 200)}`; }
}

let n = 0, failed = 0;
function one(label, root, command, expect, { says, parity = true, why = "" } = {}) {
  n += 1;
  const payload = { tool_name: "Bash", cwd: root, tool_input: { command } };
  const ts = run("node", [`${HOOKS}/src/scripts/events/closed.ts`], payload, root);
  const py = hasPython("closed.py") ? run("python3", [`${SCRIPTS}/closed.py`], payload, root) : null;
  const saysOk = !says || ts.includes(says);
  const agrees = py === null || !parity || (Boolean(ts) === Boolean(py));
  const ok = (Boolean(ts) === (expect === "speaks")) && agrees && saysOk;
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}\n        expect ${expect} · ts ${ts ? "speaks" : "silent"} · py ${py === null ? "not installed" : py ? "speaks" : "silent"}` +
    `${says ? ` · names "${says}" ${saysOk}` : ""}${parity ? "" : ` (parity waived: ${why})`}`);
  if (!ok) console.log(`        ts: ${ts.slice(0, 250)}\n        py: ${(py ?? "").slice(0, 250)}`);
}

console.log("\n=== closed");

const F10 = "the Python read the subject from the destination, so this spelling was silent";

// UNTOUCHED — a real close, counted from the page's own plan.
one("a close counts what landed",
  build("cl-ok", [["a", "spn-foundation", "&#x2705; landed"], ["b", "spn-support-ts", "&#x2705; landed"], ["c", "spn-platform-ts", "&#x2705; landed"]]),
  `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/`,
  "speaks", { says: "3 rows landed", parity: false, why: F10 });

one("carried and deferred are named beside what landed",
  build("cl-mixed", [["a", "spn-foundation", "&#x2705; landed"], ["b", "spn-support-ts", "&#x21B7; carried to N4"], ["c", "spn-platform-ts", "&#x2298; deferred until asked"]]),
  `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/`,
  "speaks", { says: "1 row landed, and 1 carried to a named successor and 1 deferred with its trigger", parity: false, why: F10 });

one("git mv is the same act by another spelling",
  build("cl-gitmv", [["a", "spn-foundation", "&#x2705; landed"]]),
  `git mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/`,
  "speaks", { says: "1 row landed", parity: false, why: F10 });

one("the one spelling the Python did handle, so the port is held to it",
  build("cl-spelled", [["a", "spn-foundation", "&#x2705; landed"]]),
  `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/001-a-subject`,
  "speaks", { says: "1 row landed" });

// THE SPLIT PLAN IS THE ARCS' ROWS. A workstream carries its plan in each arc's `state.json` and may
// have no page at all, so the count comes from the arcs' rows.
const ARC_DIR = `.spndevex/${WORKSTREAMS}/closed/001-a-subject/arcs/N002`;
const stepArc = (rows) => `${JSON.stringify({ schemaVersion: 2, arc: "N002", subject: "the-arc", title: "the arc", goal: "it lands",
  status: "LANDED", reason: null, preview: "preview.html", rows: rows.map(([id, repo, state, fields = {}]) =>
    ({ id, parent: "N002", title: "a change", kind: "change", repo, work: "DOCS", state, ...fields })) }, null, 2)}\n`;
const logLine = (kind, row, note, at = "2026-09-29T14:32+05:30") => `${JSON.stringify({ at, kind, row, note })}\n`;

one("a close with no page counts the arcs' landed rows, and a row with rows under it is not one",
  workspace("m1-cl-arcs", {
    [`${ARC_DIR}/state.json`]: stepArc([["1", "spn-foundation", "landed", { proof: "abc1234" }], ["3", "spn-support-ts", "landed", { proof: "def5678" }],
      ["3.1", "spn-support-ts", "landed", { proof: "def5678", parent: "3" }], ["4", "spn-platform-ts", "deferred", { proof: "until asked" }]]),
  }),
  `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/`,
  "speaks", { says: "2 rows landed, and 1 deferred with its trigger", parity: false, why: "the Python reads only a page" });

one("a page's scope rows and the arcs' step rows are one plan",
  workspace("m1-cl-both", {
    [`.spndevex/${WORKSTREAMS}/closed/001-a-subject/a-subject-approach.html`]: page([["a", "spn-foundation", "&#x2705; landed"]]),
    [`${ARC_DIR}/state.json`]: stepArc([["1", "spn-support-ts", "landed", { proof: "abc1234" }]]),
  }),
  `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/`,
  "speaks", { says: "2 rows landed", parity: false, why: "the Python reads only a page" });

// RULE.DEVEX.WORKSPACE.184 — A RUNNING ROW IS NOT LANDED. The gate refuses it before the move, so a
// row found here was moved past the gate, and the line must not count it or cheer.
{
  const root = workspace("m7-cl-in-progress", {
    [`${ARC_DIR}/state.json`]: stepArc([["1", "spn-foundation", "landed", { proof: "abc1234" }], ["2", "spn-support-ts", "running"]]),
    [`${ARC_DIR}/log.jsonl`]: logLine("running", "2", "row 2 runs"),
  });
  const said = run("node", [`${HOOKS}/src/scripts/events/closed.ts`],
    { tool_name: "Bash", cwd: root, tool_input: { command: `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/` } }, root);
  for (const [what, ok] of [
    ["a row in progress is named as not landed", /1 row still marked in progress/.test(said)],
    ["and it is not counted among the landed rows", /1 row landed/.test(said)],
    ["and the scope is not called finished", !/Well done/.test(said)],
  ]) { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok ? "" : `\n        ts: ${said.slice(0, 250)}`}`); }
}

// RULE.DEVEX.WORKSPACE.188 — A ROW WAITING ON A CARD IS NOT LANDED EITHER. The gate refuses it before
// the move (the refusal is proved in `t-split-plan.mjs`), so a held row found here was moved past the gate.
for (const [label, state] of [["waiting", "waiting"], ["ready", "ready"]]) {
  const root = workspace(`m11-cl-held-${state}`, {
    [`${ARC_DIR}/state.json`]: stepArc([["1", "spn-foundation", "landed", { proof: "abc1234" }], ["2", "spn-support-ts", state, { blockedBy: ["Q352"] }]]),
  });
  const said = run("node", [`${HOOKS}/src/scripts/events/closed.ts`],
    { tool_name: "Bash", cwd: root, tool_input: { command: `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/` } }, root);
  for (const [what, ok] of [
    [`a held row is named as not landed (${label})`, /1 row held on a card/.test(said)],
    [`and the scope is not called finished (${label})`, /1 row landed/.test(said) && !/Well done/.test(said)],
  ]) { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok ? "" : `\n        ts: ${said.slice(0, 250)}`}`); }
}

// KNOWN-BAD — every move that closed nothing and must stay silent.
one("backlog moving into open is work starting, not finishing",
  build("cl-start", [["a", "spn-foundation", "&#x2705; landed"]], "backlog"),
  `mv .spndevex/${WORKSTREAMS}/backlog/001-a-subject .spndevex/${WORKSTREAMS}/open/`,
  "silent");

one("an ordinary move inside a repository",
  build("cl-repo", [["a", "spn-foundation", "&#x2705; landed"]]),
  "mv spn-support-ts/src/a.ts spn-support-ts/src/b.ts",
  "silent");

one("a command that moves nothing",
  build("cl-nothing", [["a", "spn-foundation", "&#x2705; landed"]]),
  "git status --short",
  "silent");

one("a folder with neither a page nor a step table is not a scope finishing",
  workspace("m1-cl-empty", { [`.spndevex/${WORKSTREAMS}/closed/001-a-subject/notes/a.md`]: "a note\n" }),
  `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/`,
  "silent");

one("a loose file moved into closed/ is not a scope finishing",
  build("cl-file", [["a", "spn-foundation", "&#x2705; landed"]]),
  `mv notes.md .spndevex/${WORKSTREAMS}/closed/`,
  "silent");

// WHAT THE HOOK AFTER A CALL COST. The entry runs on `PostToolUse` and on `PostToolUseFailure`. Each
// check it runs writes one v 1 `CHECK` row with its own time while recording is on, and no line is written
// for the run as a whole, so a failed call, which runs no check, writes no hook row; its command row carries
// the call. The suite runs with `SPN_TELEMETRY=off`, so these cases take that variable out for the hook they spawn.
{
  const recording = () => { const copy = { ...process.env }; delete copy.SPN_TELEMETRY; return copy; };
  const hook = (payload, env) => {
    try { return execFileSync("node", [`${HOOKS}/src/scripts/events/closed.ts`], { input: JSON.stringify(payload), encoding: "utf8", cwd: payload.cwd, env, stdio: ["pipe", "pipe", "pipe"] }).trim(); }
    catch (e) { return `ERROR ${String(e.stderr ?? e.message).slice(0, 200)}`; }
  };
  const linesOf = (root) => {
    const log = join(root, ".spndevex", ".debug", "telemetry", "hooks.jsonl");
    return existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line)) : [];
  };
  const checkRows = (root) => linesOf(root).filter((line) => line.v === 1 && line.mtype === "CHECK").map((line) => `${line.event} ${line.check} ${line.verdict}`);
  const same = (label, got, expected) => {
    n += 1;
    const ok = JSON.stringify(got) === JSON.stringify(expected);
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `\n        got ${JSON.stringify(got)}\n        expected ${JSON.stringify(expected)}`}`);
  };
  const files = {
    ".spndevex/.debug/switches.json": "{\"telemetry\": true}\n",
    [`.spndevex/${WORKSTREAMS}/closed/001-a-subject/a-subject-approach.html`]: page([["a", "spn-foundation", "&#x2705; landed"]]),
  };
  const move = `mv .spndevex/${WORKSTREAMS}/open/001-a-subject .spndevex/${WORKSTREAMS}/closed/`;
  const call = (root, event, command) => ({ session_id: "sess-closed", tool_name: "Bash", tool_use_id: "toolu_closed", cwd: root,
    hook_event_name: event, tool_input: { command }, ...(event === "PostToolUseFailure" ? { error: "Exit code 128" } : { tool_response: {} }) });

  // A failed call runs no check, so it writes no hook row and no line for the run as a whole.
  const failedRoot = workspace("n006-cl-failed", files);
  const said = hook(call(failedRoot, "PostToolUseFailure", move), recording());
  same("[MKT.HOOKS.42] a failed call runs no check, so it writes no hook row under PostToolUseFailure", checkRows(failedRoot), []);
  same("[MKT.HOOKS.42] and no line for the run as a whole", linesOf(failedRoot).filter((line) => line.event === "PostToolUseFailure"), []);
  same("a move that failed closed nothing, so nothing is said", said, "");

  // A call that worked writes its check's row, and recording off writes none.
  const workedRoot = workspace("n006-cl-worked", files);
  const cheer = messageOf(hook(call(workedRoot, "PostToolUse", move), recording()));
  same("a call that worked writes its check's row under PostToolUse, and no whole-run line",
    checkRows(workedRoot), ["POST_TOOL_USE closed NOTE"]);
  same("and the close is still cheered", /1 row landed/.test(cheer), true);
  const offRoot = workspace("n006-cl-off", { [`.spndevex/${WORKSTREAMS}/closed/001-a-subject/a-subject-approach.html`]: files[`.spndevex/${WORKSTREAMS}/closed/001-a-subject/a-subject-approach.html`] });
  hook(call(offRoot, "PostToolUseFailure", move), recording());
  same("with recording off, a failed call writes no line", linesOf(offRoot), []);
  const silencedRoot = workspace("n006-cl-silenced", files);
  hook(call(silencedRoot, "PostToolUseFailure", move), { ...process.env, SPN_TELEMETRY: "off" });
  same("and none under SPN_TELEMETRY=off, as the suites run", linesOf(silencedRoot), []);
}

// A COMMAND THAT RAN AND SUCCEEDED IS KEPT BY ITS WORDS (RULE.DEVEX.AGENT.239, .240): the ledger holds the words after the program, so a changed command
// can be checked against a run of itself, and a page check or look counts as the template review a page needs before it is called ready.
{
  const { commandWordsOf, patchOf } = await import("../../../../src/scripts/lib/window.ts");
  const same = (label, got, want) => {
    n += 1;
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `\n        got ${JSON.stringify(got)} · want ${JSON.stringify(want)}`}`);
  };
  same("[MKT.HOOKS.633] commandWordsOf reads the words after a plugin's program, at most four", commandWordsOf("spn-devex workstream review show 042-restructure now"), "workstream review show");
  same("[MKT.HOOKS.633] and after a prefix of `cd … &&`", commandWordsOf("cd /repo && spnutils apps check --all"), "apps check");
  same("[MKT.HOOKS.633] any other command has none", commandWordsOf("git status --short"), null);
  same("[MKT.HOOKS.633] a program with no word after it has none", commandWordsOf("spn-devex"), null);

  const ran = (name, command, session, extra = {}) => {
    const root = workspace(name, { [`.spndevex/${WORKSTREAMS}/open/001-a-subject/a-subject-approach.html`]: page([["a", "spn-foundation", "&#x2705; landed"]]) });
    const payload = { session_id: session, tool_name: "Bash", tool_use_id: "toolu_ran", cwd: root, hook_event_name: "PostToolUse", tool_input: { command }, tool_response: { stdout: "ok\n" }, ...extra };
    execFileSync("node", [`${HOOKS}/src/scripts/events/closed.ts`], { input: JSON.stringify(payload), encoding: "utf8", cwd: root });
    return patchOf(root, session);
  };
  const ledger = ran("n6-closed-run", "spn-devex workstream review show 042", "sess-run");
  same("[MKT.HOOKS.633] a command that succeeded is on the window's ledger by its words", (ledger.commandRuns ?? []).map((one) => one.words), ["workstream review show"]);
  same("[MKT.HOOKS.633] and is no template review", ledger.templateReviews ?? [], []);
  const looked = ran("n6-closed-look", "spn-devex docs page check docs/a.md", "sess-look");
  same("[MKT.HOOKS.632] a page check is the template review a page needs, and a run too", [(looked.templateReviews ?? []).length, (looked.commandRuns ?? []).map((one) => one.words)], [1, ["docs page check docs"]]);
  const other = ran("n6-closed-other", "git status --short", "sess-other");
  same("[MKT.HOOKS.633] a command that is no plugin's program leaves the ledger without a run", other.commandRuns ?? [], []);
}

console.log(failed ? `  ${failed} FAILED` : `  all ${n} passed`);
process.exit(failed ? 1 : 0);
