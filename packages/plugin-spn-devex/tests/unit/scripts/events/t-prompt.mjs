// `prompt` — what a session is called (RULE.DEVEX.WORKSPACE.222). The script runs on every prompt, so
// the known-bad is every prompt that must NOT name the session: one that binds no workstream, one
// that repeats the name already given, and one the script cannot read. An answer on any of those
// writes over a name the developer typed, or stands between the developer and their prompt.
//
// Each case runs on a scratch workspace this file builds. The pure parts are called directly, and
// the script is run as a process wherever the case is about what reaches stdout, the exit code, or
// the record under `.spndevex/.debug/sessions/<id>/name.json`.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { PLUGIN } from "../../../helpers/harness.mjs";
import { workspace } from "../../../helpers/fixture.mjs";
import { ARCS, DEVEX, WORKSTREAMS } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { alsoOpenOf, domainReminder, domainsOf, bindingsOf, citedOf, deskReviewReminder, heartbeatReminder, handbackReminder, midRunReminder, nameToGive, readRecord, recordFile, sessionName } from "../../../../src/scripts/events/prompt.ts";
import { bindNamed, closeDeskReview, deskReviewOf, openDeskReview, windowSet } from "../../../../src/scripts/lib/window.ts";

const SCRIPT = resolve(PLUGIN, "src", "scripts", "events", "prompt.ts");
const EVENT = "UserPromptSubmit";

const THIS = "020-agent-workstream-improvements";
const NEXT = "021-next-subject";
const DONE = "008-plain-language";
const arcState = (arc, subject) => JSON.stringify({ arc, subject });

// One workstream in each state. `021` holds an arc numbered `N011` as `020` does, so a reload
// handover that reads the waiting arc as its own is caught by the name it gives.
const files = {
  [`${DEVEX}/${WORKSTREAMS}/open/${THIS}/${ARCS}/N011/state.json`]: arcState("N011", "artifacts-by-domain"),
  [`${DEVEX}/${WORKSTREAMS}/open/${THIS}/${ARCS}/N012/state.json`]: arcState("N012", "session-names"),
  [`${DEVEX}/${WORKSTREAMS}/open/${THIS}/${ARCS}/ideate/state.json`]: arcState("ideate", "shaping-the-subject"),
  [`${DEVEX}/${WORKSTREAMS}/open/${THIS}/${ARCS}/follow-ups/state.json`]: arcState("follow-ups", "loose-ends"),
  [`${DEVEX}/${WORKSTREAMS}/backlog/${NEXT}/${ARCS}/N011/state.json`]: arcState("N011", "same-number"),
  // The old layout: an arc as a file. It names no subject, so the workstream form is given.
  [`${DEVEX}/${WORKSTREAMS}/closed/${DONE}/${ARCS}/N119-fresh-window.md`]: "# the arc\n\nStatus: **RUNNING**\n",
  "spn-support-ts/src/a.ts": "export const a = 1;\n",
};
const build = (name, more = {}) => workspace(`prompt-${name}`, { ...files, ...more });

// The handover block as the template lays it out: eight labels, every value in the column
// `do not touch:` sets, and a long value wrapped onto a line indented to that column.
const handover = (next) => [
  `continue:     ${next}`,
  "model:        Opus 5.5, effort high",
  `read first:   \`/work/${DEVEX}/${WORKSTREAMS}/open/${THIS}/${ARCS}/N011/state.json\` (fields, and row 3)`,
  "pins:         spn-foundation db1e69f · spn-claude-marketplace 7fc99c1",
  "state:        row 1 landed",
  "live now:     no reload",
  "done when:    Commands row `suites` → exit 0",
  "do not touch: nothing",
  "open:         none",
].join("\n");
// A block that names no folder anywhere else, so only its `continue:` line can bind a workstream.
const bare = (next) => `continue:     ${next}\nmodel:        Opus 5.5, high effort`;
const fenced = (block) => `Pick this up.\n\n\`\`\`text\n${block}\n\`\`\`\n`;

const toArc = (arc) => `workstream \`${THIS}\`, arc \`${arc}\`, row 3, in a \`spn-claude-marketplace\` window`;
const RELOAD = `open workstream \`${NEXT}\`; \`${THIS}\` N011 waits on it`;

let n = 0, failed = 0;
function same(label, got, expected) {
  n += 1;
  const ok = JSON.stringify(got) === JSON.stringify(expected);
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok ? "" : `\n        got ${JSON.stringify(got)}\n        expected ${JSON.stringify(expected)}`}`);
}

// The suites run with `SPN_TELEMETRY=off`, and a hook started here must not find the real workspace
// through the session's own project folder.
const quiet = () => { const copy = { ...process.env, SPN_TELEMETRY: "off" }; delete copy.CLAUDE_PROJECT_DIR; return copy; };

/** Run the script as the harness does: the event on stdin. Returns the exit code and both streams. */
function hook(input, cwd, env = quiet()) {
  const ran = spawnSync("node", [SCRIPT], { input: typeof input === "string" ? input : JSON.stringify(input), encoding: "utf8", cwd, env });
  return { exit: ran.status, out: (ran.stdout ?? "").trim(), err: (ran.stderr ?? "").trim() };
}
const event = (root, session, prompt, cwd = root) => ({ session_id: session, cwd, hook_event_name: EVENT, prompt });
/** The title an answer carries, `null` where nothing was printed, and `"UNREADABLE"` where it is not the answer's shape. */
function titleOf(ran) {
  if (!ran.out) return null;
  try {
    const answer = JSON.parse(ran.out);
    const specific = answer.hookSpecificOutput ?? {};
    return Object.keys(answer).join() === "hookSpecificOutput" && specific.hookEventName === EVENT ? specific.sessionTitle ?? "UNREADABLE" : "UNREADABLE";
  } catch { return "UNREADABLE"; }
}
const recordOf = (root, session) => readRecord(recordFile(root, session));
const sessionsFolder = (root) => join(root, DEVEX, ".debug", "sessions");
const recordsIn = (root) => (existsSync(sessionsFolder(root))
  ? readdirSync(sessionsFolder(root)).filter((id) => existsSync(join(sessionsFolder(root), id, "name.json"))) : []);

console.log("\n=== prompt");

// ---------------------------------------------------------------- the name a prompt gives
{
  const root = build("pure");

  // UNTOUCHED — the workstream form, from a folder in each of the three states.
  same("[MKT.HOOKS.48] a prompt that names one open workstream gives the folder's name",
    sessionName(`pick up ${THIS} where it stands`, root), { name: THIS, form: "workstream" });
  same("[MKT.HOOKS.48] a workstream in backlog/ is named the same way",
    sessionName(`open \`${NEXT}\` next`, root), { name: NEXT, form: "workstream" });
  same("[MKT.HOOKS.48] and so is one in closed/",
    sessionName(`what did ${DONE} land?`, root), { name: DONE, form: "workstream" });
  same("[MKT.HOOKS.48] a path into the workstream names it, and naming it twice is still one workstream",
    sessionName(`read /work/${DEVEX}/${WORKSTREAMS}/open/${THIS}/notes/N012/plan.md, then ${THIS}/approach.html`, root),
    { name: THIS, form: "workstream" });

  // UNTOUCHED — the arc form, from a handover block.
  same("[MKT.HOOKS.49] a handover that names a workstream and an arc of it gives the arc form",
    sessionName(fenced(handover(toArc("N011"))), root), { name: "020-N011 artifacts-by-domain", form: "arc" });
  same("[MKT.HOOKS.49] the block is read with no fence around it, as a copy control hands it over",
    sessionName(handover(toArc("N012")), root), { name: "020-N012 session-names", form: "arc" });
  same("[MKT.HOOKS.49] an arc named on the wrapped line of `continue:` is read",
    sessionName(handover(`workstream \`${THIS}\`,\n              arc \`N011\`, row 3`), root), { name: "020-N011 artifacts-by-domain", form: "arc" });
  same("[MKT.HOOKS.49] a closed workstream that holds only an old arc file gives the workstream form",
    sessionName(handover(`workstream \`${DONE}\`, arc \`N119\`, row 1`), root), { name: DONE, form: "workstream" });
  same("[MKT.HOOKS.49] a handover that names the workstream by its number gives the arc form",
    sessionName(handover("020 · N011 — row 8, then row 10"), root), { name: "020-N011 artifacts-by-domain", form: "arc" });
  same("[MKT.HOOKS.49] the number and the arc after a comma give the arc form too",
    sessionName(handover("020, N011"), root), { name: "020-N011 artifacts-by-domain", form: "arc" });
  same("[MKT.HOOKS.49] a number with no folder gives no name",
    sessionName(bare("099 · N011 — row 1"), root), null);
  same("[MKT.HOOKS.49] the reload form written with numbers: the window takes the first-named workstream",
    sessionName(handover("open workstream 021; 020 N011 waits on it"), root), { name: NEXT, form: "workstream" });

  // The two role arcs, by name.
  same("[MKT.HOOKS.488] a `continue:` line that reads `<ws> · ideate` names the workstream's session and carries the arc's subject",
    sessionName(handover(`${THIS} · ideate`), root), { name: "020-ideate shaping-the-subject", form: "arc" });
  same("[MKT.HOOKS.488] a `continue:` line that reads `<ws>/follow-ups` does the same",
    sessionName(handover(`${THIS}/follow-ups`), root), { name: "020-follow-ups loose-ends", form: "arc" });

  // KNOWN-BAD — a handover with no arc to start on gives the workstream form, never an arc form.
  same("[MKT.HOOKS.49] an arc with no file in the workstream's arcs/ gives the workstream form",
    sessionName(handover(toArc("N099")), root), { name: THIS, form: "workstream" });
  same("[MKT.HOOKS.49] the reload form names the workstream to open, and the waiting arc is not its own",
    sessionName(handover(RELOAD), root), { name: NEXT, form: "workstream" });
  same("[MKT.HOOKS.49] a `continue:` line that names no arc gives the workstream form",
    sessionName(handover(`workstream \`${THIS}\`, in a \`spn-foundation\` window`), root), { name: THIS, form: "workstream" });

  // KNOWN-BAD — nothing is bound.
  same("[MKT.HOOKS.50] a prompt that names no workstream binds none",
    sessionName("why does the release gate refuse a dirty tree?", root), null);
  same("[MKT.HOOKS.50] a name shaped as a workstream with no folder binds none",
    sessionName("continue 099-not-here from row 2", root), null);
  same("[MKT.HOOKS.50] a prompt with no handover that holds only a number binds nothing",
    sessionName("what did 020 land, and is 021 next?", root), null);
  same("[MKT.HOOKS.50] two workstreams in one prompt, with no handover, bind neither",
    sessionName(`compare ${THIS} with ${NEXT}`, root), null);
  same("[MKT.HOOKS.50] a date and a version are not workstreams",
    sessionName("on 2026-10-02 the plugins went to 0.13.0, and 100-200 rows moved", root), null);
  same("[MKT.HOOKS.50] a workspace with no workstreams binds none",
    sessionName(`pick up ${THIS}`, workspace("prompt-empty")), null);
}

// ---------------------------------------------------------------- the workstreams a handover owns
{
  const root = build("owns");
  same("[MKT.HOOKS.49] a handover naming `020 · N011` owns the workstream whose number it is",
    bindingsOf(handover("020 · N011 — row 8"), root, "sess-owns"), [{ name: THIS, by: "handover" }]);
  same("[MKT.HOOKS.49] a handover naming a number with no folder owns nothing, and the prompt binds nothing",
    bindingsOf(bare("099 · N011"), root, "sess-owns"), []);
  same("[MKT.HOOKS.310] a bare number after the first is a mention, and owns nothing",
    bindingsOf(bare(`workstream ${THIS}: N011 row 3; later checks waits for 021`), root, "sess-owns"), [{ name: THIS, by: "handover" }]);
  same("[MKT.HOOKS.310] a first workstream named by its number is still owned",
    bindingsOf(bare("020 · N011, then 021 waits on it"), root, "sess-owns"), [{ name: THIS, by: "handover" }]);
  same("[MKT.HOOKS.310] a handover whose line opens on an arc owns nothing, though a workstream is named later in it",
    bindingsOf(bare("N011's run, stack half; carried: the launchpad journeys (021)"), root, "sess-owns"), []);
  same("[MKT.HOOKS.310] a handover whose line opens with the workstream and its arc owns that workstream",
    bindingsOf(bare(`${THIS}/N011 — row 3, then 021 waits on it`), root, "sess-owns"), [{ name: THIS, by: "handover" }]);
  same("[MKT.HOOKS.310] two workstreams named by their whole folder names are both owned",
    bindingsOf(bare(`workstreams ${THIS} and ${NEXT}: N011`), root, "sess-owns"), [{ name: THIS, by: "handover" }, { name: NEXT, by: "handover" }]);
}

// ---------------------------------------------------------------- what a line owns, and what it only cites (036 N015)
{
  const root = build("cites");
  const owns = (line) => bindingsOf(bare(line), root, "sess-cites").map((one) => one.name);
  const cites = (line) => (typeof citedOf === "function" ? citedOf(bare(line), root) : null);
  same("[MKT.HOOKS.310] a second workstream the line is raised by owns nothing and is cited",
    [owns(`${THIS} N011, raised by ${NEXT}`), cites(`${THIS} N011, raised by ${NEXT}`)], [[THIS], [NEXT]]);
  same("[MKT.HOOKS.310] a second workstream the line waits for owns nothing and is cited",
    [owns(`${THIS} N011 row 3 waits for ${NEXT}`), cites(`${THIS} N011 row 3 waits for ${NEXT}`)], [[THIS], [NEXT]]);
  same("[MKT.HOOKS.310] two workstreams joined by and are both owned, and none is cited",
    [owns(`${THIS} and ${NEXT}: N011`), cites(`${THIS} and ${NEXT}: N011`)], [[THIS, NEXT], []]);
  same("[MKT.HOOKS.310] a workstream named with an arc of its own is owned, in each of the three forms",
    [owns(`${THIS}, N011; ${NEXT}, N001`), owns(`${THIS}/N011 and later ${NEXT}/N001`), owns("020 · N011; 021 · N001")], [[THIS, NEXT], [THIS, NEXT], [THIS, NEXT]]);
  same("[MKT.HOOKS.310] a bare number after the first, with no arc, is a mention: owned nothing and cited nothing",
    [owns(`${THIS} N011, then 021 waits on it`), cites(`${THIS} N011, then 021 waits on it`)], [[THIS], []]);
  same("[MKT.HOOKS.310] a prompt with no handover cites nothing", citedOf?.(`compare ${THIS} with ${NEXT}`, root) ?? null, []);
  hook(event(root, "sess-cited", fenced(handover(`${THIS} N011, raised by ${NEXT}`))), root);
  const held = JSON.parse(readFileSync(join(root, DEVEX, ".debug", "sessions", "sess-cited", "window.json"), "utf8"));
  same("[MKT.HOOKS.310] the hook writes the first as owned and the cited one as visited",
    [held.workstreams[THIS]?.tie, held.workstreams[NEXT]?.tie], ["owns", "visits"]);
}

// ---------------------------------------------------------------- a run outside the workspace, with the project directory at it (036 N015)
{
  const root = build("outside");
  const away = join(root, "..", "outside-away");
  mkdirSync(away, { recursive: true });
  const env = { ...process.env, SPN_TELEMETRY: "off", CLAUDE_PROJECT_DIR: root };
  hook(event(root, "sess-away", fenced(handover(toArc("N011"))), away), away, env);
  const noteFile = join(root, DEVEX, ".debug", "sessions", "sess-away", "window.json");
  same("[MKT.HOOKS.340] a handover sent with cwd outside the workspace and the project directory at it binds its workstream",
    existsSync(noteFile) ? JSON.parse(readFileSync(noteFile, "utf8")).workstreams[THIS]?.tie : null, "owns");
  same("[MKT.HOOKS.340] and nothing is written in the bare directory", existsSync(join(away, DEVEX)), false);
}

// ---------------------------------------------------------------- `also open:` is visited, never owned (S175)
{
  const root = build("also-open");
  const withBoth = `${handover(`${toArc("N011")}\n              also open: \`${NEXT}\``)}\nalso open:    \`${DONE}\` (closed, for reference)`;
  same("a handover with `continue:` and `also open:` owns only the workstream `continue:` names",
    bindingsOf(withBoth, root, "sess-also"), [{ name: THIS, by: "handover" }]);
  same("the workstreams `also open:` names, inside `continue:` and on a line of its own, are read as visited",
    alsoOpenOf(withBoth, root), [NEXT, DONE]);
  same("the name still comes from the `continue:` line alone", sessionName(withBoth, root), { name: "020-N011 artifacts-by-domain", form: "arc" });
  same("a prompt with no handover names nothing as also open", alsoOpenOf(`also open: ${NEXT}`, root), []);
  const ran = hook(event(root, "sess-also", fenced(withBoth)), root);
  const note = JSON.parse(readFileSync(join(root, DEVEX, ".debug", "sessions", "sess-also", "window.json"), "utf8"));
  same("the hook writes the window as owner of `continue:`'s workstream and visitor of the rest",
    [ran.exit, note.workstreams[THIS]?.tie, note.workstreams[NEXT]?.tie, note.workstreams[DONE]?.tie], [0, "owns", "visits", "visits"]);
}

// ---------------------------------------------------------------- the decision
{
  const workstream = { name: THIS, form: "workstream" };
  const other = { name: NEXT, form: "workstream" };
  const arc = { name: "020-N011 artifacts-by-domain", form: "arc" };
  const later = { name: "020-N012 session-names", form: "arc" };
  same("[MKT.HOOKS.48] with nothing recorded, the workstream form is given", nameToGive(workstream, null), workstream);
  same("[MKT.HOOKS.49] with nothing recorded, the arc form is given", nameToGive(arc, null), arc);
  same("[MKT.HOOKS.49] a handover's arc form replaces a recorded workstream form", nameToGive(arc, workstream), arc);
  same("[MKT.HOOKS.49] a handover to another arc replaces a recorded arc form", nameToGive(later, arc), later);
  same("[MKT.HOOKS.50] no name worked out gives nothing, whatever is recorded", [nameToGive(null, null), nameToGive(null, arc)], [null, null]);
  same("[MKT.HOOKS.51] known-bad: the name recorded last is not given again, in either form",
    [nameToGive(workstream, workstream), nameToGive(arc, arc)], [null, null]);
  same("[MKT.HOOKS.51] known-bad: another workstream named later changes nothing", nameToGive(other, workstream), null);
  same("[MKT.HOOKS.51] known-bad: a workstream named after an arc form changes nothing", nameToGive(workstream, arc), null);
}

// ---------------------------------------------------------------- the script, as the harness runs it
{
  // UNTOUCHED — the workstream form reaches stdout in the answer's shape, and the record is written.
  const root = build("run");
  const first = hook(event(root, "sess-one", `pick up ${THIS}`), root);
  same("[MKT.HOOKS.48] the first prompt that names a workstream names the session, and exits 0",
    [first.exit, titleOf(first), first.err], [0, THIS, ""]);
  same("[MKT.HOOKS.48] the answer is exactly the documented object",
    first.out, JSON.stringify({ hookSpecificOutput: { hookEventName: EVENT, sessionTitle: THIS } }));
  same("[MKT.HOOKS.48] the record holds the name and its form, one file for the session",
    [recordOf(root, "sess-one"), recordsIn(root)], [{ name: THIS, form: "workstream" }, ["sess-one"]]);

  // KNOWN-BAD — the same name again. An answer here writes over a name the developer typed.
  const again = hook(event(root, "sess-one", `carry on with ${THIS}, row 2`), root);
  same("[MKT.HOOKS.51] known-bad: a second prompt with the same name is silent", [again.exit, again.out], [0, ""]);

  // KNOWN-BAD — another workstream named later, and a prompt that binds none.
  const elsewhere = hook(event(root, "sess-one", `how did ${DONE} close?`), root);
  same("[MKT.HOOKS.51] known-bad: a later prompt naming another workstream is silent, and the record stays",
    [elsewhere.exit, elsewhere.out, recordOf(root, "sess-one")], [0, "", { name: THIS, form: "workstream" }]);
  const plain = hook(event(root, "sess-one", "run the gates"), root);
  same("[MKT.HOOKS.50] a prompt that names nothing is silent, and the record stays",
    [plain.exit, plain.out, recordOf(root, "sess-one")], [0, "", { name: THIS, form: "workstream" }]);

  // UNTOUCHED — a handover upgrades the workstream form, and a second paste of it is silent.
  const upgraded = hook(event(root, "sess-one", fenced(handover(toArc("N011")))), root);
  same("[MKT.HOOKS.49] a handover after a workstream name gives the arc form",
    [upgraded.exit, titleOf(upgraded), recordOf(root, "sess-one")],
    [0, "020-N011 artifacts-by-domain", { name: "020-N011 artifacts-by-domain", form: "arc" }]);
  const pasted = hook(event(root, "sess-one", fenced(handover(toArc("N011")))), root);
  same("[MKT.HOOKS.51] known-bad: the same handover pasted again is silent", [pasted.exit, pasted.out], [0, ""]);
  const back = hook(event(root, "sess-one", `back to ${THIS} in general`), root);
  same("[MKT.HOOKS.51] known-bad: naming the workstream after the arc form is silent, so the session keeps its arc",
    [back.exit, back.out, recordOf(root, "sess-one")], [0, "", { name: "020-N011 artifacts-by-domain", form: "arc" }]);

  // UNTOUCHED — a session is its own: another window in the same workspace is named from nothing.
  const second = hook(event(root, "sess-two", fenced(handover(RELOAD))), root);
  same("[MKT.HOOKS.49] the reload form names a second session for the workstream it opens",
    [second.exit, titleOf(second), recordOf(root, "sess-two")], [0, NEXT, { name: NEXT, form: "workstream" }]);
  same("[MKT.HOOKS.48] each session has its own record", recordsIn(root).sort(), ["sess-one", "sess-two"]);

  // UNTOUCHED — a window rooted in a member repository finds the workspace above it.
  const member = hook(event(root, "sess-three", `pick up ${THIS}`, join(root, "spn-support-ts", "src")), join(root, "spn-support-ts"));
  same("[MKT.HOOKS.48] a prompt typed in a member repository finds the workspace above it", [member.exit, titleOf(member)], [0, THIS]);
}

{
  // KNOWN-BAD — nothing bound: no answer and no record.
  const root = build("none");
  const two = hook(event(root, "sess-none", `compare ${THIS} with ${NEXT}`), root);
  const nothing = hook(event(root, "sess-none", "what is a hook?"), root);
  same("[MKT.HOOKS.50] known-bad: two workstreams in one prompt get no answer", [two.exit, two.out], [0, ""]);
  same("[MKT.HOOKS.50] known-bad: a prompt that names none gets no answer", [nothing.exit, nothing.out], [0, ""]);
  same("[MKT.HOOKS.50] and no record is written for a session that was given no name", recordsIn(root), []);

  // KNOWN-BAD — a session with no id gets no record and no name.
  const noId = hook({ cwd: root, hook_event_name: EVENT, prompt: `pick up ${THIS}` }, root);
  const emptyId = hook(event(root, "", `pick up ${THIS}`), root);
  const noUsableId = hook(event(root, "../..", `pick up ${THIS}`), root);
  same("[MKT.HOOKS.52] known-bad: a payload with no session id gets no name and no record",
    [noId.exit, noId.out, emptyId.exit, emptyId.out, noUsableId.exit, noUsableId.out, recordsIn(root)], [0, "", 0, "", 0, "", []]);
}

{
  // UNTOUCHED — a prompt that is not JSON-safe still gets valid JSON, with the exact name.
  const root = build("unsafe");
  const unsafe = `"quoted" and 'single'\n\twith a tab, a \\ backslash, \`backticks\`, \${braces} and </script>\r\nthen ${THIS} \u0000 "end`;
  const ran = hook(event(root, "sess-unsafe", unsafe), root);
  same("[MKT.HOOKS.52] a prompt holding quotes, newlines and backticks still gets valid JSON out",
    [ran.exit, titleOf(ran), ran.out.split("\n").length], [0, THIS, 1]);
  const block = hook(event(root, "sess-unsafe-arc", `"so" \`here\`:\n${handover(toArc("N011"))}\n"and" more`), root);
  same("[MKT.HOOKS.52] and so does a handover wrapped in quotes and backticks", [block.exit, titleOf(block)], [0, "020-N011 artifacts-by-domain"]);
}

{
  // KNOWN-BAD — a payload the script cannot read. Exit 0 and nothing printed, on either stream.
  const root = build("broken");
  for (const [what, input] of [
    ["a payload that is not JSON", `{"session_id": "sess-broken", "prompt": "pick up ${THIS}`],
    ["an empty payload", ""],
    ["a payload that is JSON `null`", "null"],
    ["a payload that is a list", `["${THIS}"]`],
    ["a prompt that is not text", JSON.stringify({ session_id: "sess-broken", cwd: root, prompt: { text: THIS } })],
    ["a session id that is not text", JSON.stringify({ session_id: 7, cwd: root, prompt: `pick up ${THIS}` })],
    ["a folder that is not text", JSON.stringify({ session_id: "sess-broken", cwd: 7, prompt: "what is a hook?" })],
  ]) {
    const ran = hook(input, root);
    same(`[MKT.HOOKS.52] known-bad: ${what} ends in exit 0 with nothing printed`, [ran.exit, ran.out, ran.err], [0, "", ""]);
  }
  same("[MKT.HOOKS.52] and none of them left a record", recordsIn(root), []);

  // KNOWN-BAD — outside any workspace there is nothing to name a session from.
  const outside = hook(event("/", "sess-outside", `pick up ${THIS}`), "/");
  same("[MKT.HOOKS.52] known-bad: a prompt typed outside any workspace ends in exit 0 with nothing printed",
    [outside.exit, outside.out, outside.err], [0, "", ""]);

  // KNOWN-BAD — a record that cannot be written gives no name, so the next prompt cannot give it twice.
  const blocked = build("blocked", { [`${DEVEX}/.debug/sessions`]: "a file where the folder of sessions belongs\n" });
  const ran = hook(event(blocked, "sess-blocked", `pick up ${THIS}`), blocked);
  same("[MKT.HOOKS.52] known-bad: a name that cannot be recorded is not given", [ran.exit, ran.out, ran.err], [0, "", ""]);

  // KNOWN-BAD — a record that holds something else is read as no record.
  const odd = build("odd-record", { [`${DEVEX}/.debug/sessions/sess-odd/name.json`]: "{\"name\": 7" });
  const reread = hook(event(odd, "sess-odd", `pick up ${THIS}`), odd);
  same("[MKT.HOOKS.52] a record that cannot be read counts as none, and the name is given",
    [reread.exit, titleOf(reread), recordOf(odd, "sess-odd")], [0, THIS, { name: THIS, form: "workstream" }]);
}

// ---------------------------------------------------------------- what the run cost, and the wiring
{
  const recording = () => { const copy = quiet(); delete copy.SPN_TELEMETRY; return copy; };
  const linesOf = (root) => {
    const log = join(root, DEVEX, ".debug", "telemetry", "hooks.jsonl");
    return existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line)) : [];
  };
  const on = build("recorded", { [`${DEVEX}/.debug/switches.json`]: "{\"telemetry\": true}\n" });
  hook(event(on, "sess-timed", `pick up ${THIS}`), on, recording());
  same("[MKT.HOOKS.48] while recording is on, a run writes its check's one row",
    linesOf(on).map((line) => `${line.mtype} ${line.check} ${line.session}`),
    ["CHECK name sess-timed"]);
  const off = build("not-recorded");
  hook(event(off, "sess-timed", `pick up ${THIS}`), off, recording());
  same("[MKT.HOOKS.48] with recording off, a run writes no line", linesOf(off), []);

  const wiring = JSON.parse(readFileSync(resolve(PLUGIN, "src", "hooks", "hooks.json"), "utf8")).hooks[EVENT];
  same("[MKT.HOOKS.05] the wiring declares one entry for the prompt: the bundled script, with a 10 second timeout",
    wiring, [{ hooks: [{ type: "command", command: "node \"${CLAUDE_PLUGIN_ROOT}\"/dist/events/prompt.mjs", timeout: 10 }] }]);
}

console.log("\n=== prompt — the mid-run reminder, while a go of the window has work running or ready (036 N009)");
{
  const part = (id, state, entry) => ({ id, repo: "spn-x", work: "CODE", entries: [entry], tests: [], minutes: null, measuredFrom: null,
    waitsOn: [], model: "opus", signature: "abc12345", state });
  const going = (name, parts) => build(name, { [`${DEVEX}/${WORKSTREAMS}/open/${THIS}/${ARCS}/N011/go.json`]:
    `${JSON.stringify({ schemaVersion: 1, lead: "N011", scope: ["N011"], writtenAt: "2026-10-31T00:00:00Z", parts }, null, 2)}\n` });
  const reminderOf = (ran) => { try { return JSON.parse(ran.out).hookSpecificOutput?.additionalContext ?? null; } catch { return null; } };
  const running = going("go-running", [part("code-spn-x-1", "running", "N011/E1"), part("code-spn-x-2", "ready", "N011/E2")]);
  const told = hook(event(running, "sess-305", `On ${THIS}: the drawer should open on the left.`), running);
  const said = reminderOf(told);
  same("[MKT.HOOKS.305] while a go has a part running or ready, the developer's message comes with the mid-run reminder",
    [told.exit, Boolean(said?.startsWith(`A go is running: ${THIS}/N011 (1 running, 1 ready).`)), Boolean(said?.includes("a change mid-run"))], [0, true, true]);
  same("[MKT.HOOKS.305] and the session's name is still given beside it", titleOf({ out: JSON.stringify({ hookSpecificOutput: { ...JSON.parse(told.out).hookSpecificOutput, additionalContext: undefined } }) }), THIS);
  const again = reminderOf(hook(event(running, "sess-305", "And the button reads Save."), running));
  same("[MKT.HOOKS.305] every message of the bound window carries it while the go runs", Boolean(again?.startsWith("A go is running:")), true);
  const held = going("go-held", [part("code-spn-x-1", "held", "N011/E1"), part("code-spn-x-2", "landed", "N011/E2")]);
  same("[MKT.HOOKS.305] a go with only held and landed parts brings no reminder",
    reminderOf(hook(event(held, "sess-305-held", `On ${THIS}: the drawer should open on the left.`), held)), null);
  same("[MKT.HOOKS.305] a window bound to no workstream hears nothing",
    reminderOf(hook(event(running, "sess-305-unbound", "What time is it?"), running)), null);
}

// S48: the domain a prompt touches brings its views and its skill (RULE.DEVEX.AGENT.177).
{
  const site = domainsOf("make the topic page's band read better");
  same("[MKT.HOOKS.507] a prompt touching a site page names UX, UI, VOICE, MARKETING and spn-surface:design",
    site.find((one) => one.domain === "Support · Surface (a site page)"), { domain: "Support · Surface (a site page)", views: ["UX", "UI", "VOICE", "MARKETING"], skill: "spn-surface:design" });
  same("[MKT.HOOKS.507] one touching docs names VOICE and the prose rewriter",
    domainsOf("tidy the guide's wording").find((one) => one.domain === "DevEx (docs)"), { domain: "DevEx (docs)", views: ["VOICE"], skill: "spn-devex:spn-prose-rewriter or spn-devex:spn-block-rewriter" });
  same("[MKT.HOOKS.507] a prompt that touches no domain names none", domainsOf("What time is it?"), []);
  same("[MKT.HOOKS.507] the reminder names each view, the skill and the rule",
    /UX, UI, VOICE, MARKETING and spn-surface:design/.test(domainReminder(site)) && /RULE\.DEVEX\.AGENT\.177/.test(domainReminder(site)), true);
}

console.log("\n=== prompt — while a go runs, a heartbeat comes once in every 20 minutes (RULE.DEVEX.WORKSPACE.499)");
{
  const part = (id, state) => ({ id, repo: "spn-x", work: "CODE", entries: ["N001/E1"], tests: [], minutes: null, measuredFrom: null, waitsOn: [], model: "opus", signature: "abc12345", state });
  const plan = (state) => `${JSON.stringify({ schemaVersion: 1, lead: "N001", scope: ["N001"], writtenAt: "2026-10-31T00:00:00Z", parts: [part("code-spn-x-1", state)] }, null, 2)}\n`;
  const going = (name, state) => workspace(`prompt-${name}`, {
    [`${DEVEX}/${WORKSTREAMS}/open/050-probe/${ARCS}/N001/state.json`]: "{}\n",
    [`${DEVEX}/${WORKSTREAMS}/open/050-probe/${ARCS}/N001/go.json`]: plan(state),
  });
  const T0 = Date.parse("2026-12-27T10:00:00Z");
  const MIN = 60 * 1000;
  const root = going("beat", "running");
  bindNamed(root, "beat-1", "050-probe", "prompt");
  const mine = windowSet(root, "beat-1");
  const at = (minutes) => heartbeatReminder(root, "beat-1", mine, T0 + minutes * MIN);
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] the first prompt of a go only starts the clock: no heartbeat", at(0), "");
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] no heartbeat before 20 minutes", at(19), "");
  const beat = at(21);
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] one heartbeat after 20 minutes, naming the unlocked-work words", /Heartbeat/.test(beat) && /Nothing unlocked is left:/.test(beat) && /one short line on what landed/.test(beat), true);
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.777] the heartbeat reads the go's phase: no full run before the final phase", /go's phase/.test(beat) && /never start a full run/.test(beat) && /switch-back/.test(beat), true);
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] and not another until 20 minutes after it", at(30), "");
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] the next beat comes 20 minutes later", /Heartbeat/.test(at(42)), true);
  const idle = going("beat-idle", "landed");
  bindNamed(idle, "beat-2", "050-probe", "prompt");
  const none = windowSet(idle, "beat-2");
  heartbeatReminder(idle, "beat-2", none, T0);
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] no heartbeat while no part of a go runs", heartbeatReminder(idle, "beat-2", none, T0 + 30 * MIN), "");
}

console.log("\n=== prompt — a go of records is heard, and a hand-back asks who is free (RULE.DEVEX.WORKSPACE.499)");
{
  const later = new Date(Date.now() + 86_400_000).toISOString();
  const order = (status) => JSON.stringify({ id: "1-O1", isActive: true, changeId: "1", dependsOn: [], status, claimedUntil: later, steps: [] });
  const made = (name, status) => workspace(`prompt-${name}`, {
    "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }),
    "devex/data/datasets/spn-workstreams/records/workstreams-workstream/1.json": JSON.stringify({ id: "1", status: "OPEN", isActive: true }),
    "devex/data/datasets/spn-workstreams/records/workstreams-order/1-O1.json": order(status),
  });
  const running = made("records-go", "RUNNING");
  const said = midRunReminder(running, new Set());
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] a go of a workstream of records is heard: its orders, and that a question stops nothing", /A go is running: 1 \(1 running/.test(said) && /question, an idea or a later want stops nothing/.test(said) && /order hold/.test(said), true);
  same("[MKT.HOOKS.600] no go where no order runs", midRunReminder(made("records-idle", "PLANNED"), new Set()), "");
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] a helper's hand-back while a go runs asks who is free and what holds the next step", /who is free now, what holds the next step/.test(handbackReminder(running, new Set(), "<task-notification>\n<task-id>x</task-id>")), true);
  same("[MKT.HOOKS.600] the developer's own message brings no hand-back line", handbackReminder(running, new Set(), "go on"), "");
  const T0 = Date.parse("2026-12-27T10:00:00Z");
  heartbeatReminder(running, "beat-r", new Set(), T0);
  same("[MKT.HOOKS.600] [RULE.DEVEX.WORKSPACE.499] the heartbeat asks who is free and keeps every check", /who is free/.test(heartbeatReminder(running, "beat-r", new Set(), T0 + 21 * 60000)) , true);
}

console.log("\n=== prompt — while a desk review is open every message is a review item (RULE.DEVEX.AGENT.238)");
{
  const part = (state) => ({ id: "code-spn-x-1", repo: "spn-x", work: "CODE", entries: ["N001/E1"], tests: [], minutes: null, measuredFrom: null, waitsOn: [], model: "opus", signature: "abc12345", state });
  const root = workspace("prompt-desk", {
    [`${DEVEX}/${WORKSTREAMS}/open/050-probe/${ARCS}/N001/state.json`]: "{}\n",
    [`${DEVEX}/${WORKSTREAMS}/open/050-probe/${ARCS}/N001/go.json`]: `${JSON.stringify({ schemaVersion: 1, lead: "N001", scope: ["N001"], writtenAt: "2026-10-31T00:00:00Z", parts: [part("running")] }, null, 2)}\n`,
  });
  bindNamed(root, "desk-1", "050-probe", "prompt");
  const PROMPT = "the card padding looks off on the page";
  const before = hook(event(root, "desk-1", PROMPT), root);
  same("[MKT.HOOKS.621] with no desk review open, a running go brings its mid-run reminder", /A go is running/.test(before.out), true);
  openDeskReview(root, "desk-1", "050-probe", "http://127.0.0.1:9448/?path=/story/card");
  same("[MKT.HOOKS.621] the window reads the review it opened", deskReviewOf(root, "desk-1")?.surface, "http://127.0.0.1:9448/?path=/story/card");
  const during = hook(event(root, "desk-1", PROMPT), root);
  same("[MKT.HOOKS.621] [RULE.DEVEX.AGENT.238] while it is open the message is a review item and the change-mid-run text is dropped", /desk review of http:\/\/127\.0\.0\.1:9448/.test(during.out) && !/A go is running/.test(during.out), true);
  same("[MKT.HOOKS.621] the reminder says what waits until the review closes", /Tests, proof runs, pushes, pull requests, merges, releases and move guides wait/.test(deskReviewReminder({ workstream: "050-probe", surface: "x" })), true);
  same("[MKT.HOOKS.621] closing it returns what it held, and the next message is read as before", closeDeskReview(root, "desk-1")?.workstream === "050-probe" && /A go is running/.test(hook(event(root, "desk-1", PROMPT), root).out), true);
  same("[MKT.HOOKS.621] closing a review that is not open says so with no change", closeDeskReview(root, "desk-1"), null);
}

console.log(failed ? `  ${failed} FAILED` : `  all ${n} passed`);
process.exit(failed ? 1 : 0);
