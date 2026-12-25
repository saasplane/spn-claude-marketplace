// `lib/migration.ts` — the migrations a release ships, the workspace's ledger, and where each one
// stands. Each case is a throwaway workspace: migration 001's own check over a workstream kept in the
// old shape and one kept as data, and made-up migrations for a script, steps and the id order.
//
// A Plan row keeps no stamp now (f9ad155ff, RULE.DEVEX.WORKSPACE.698), but migrations 001, 002 and 005 still read and write one on a page
// written before: their cases stay, and say a stamp by hand into the page they migrate (the fixture writes none unless given).
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BASE, workspace } from "../../../helpers/fixture.mjs";
import { arcData, cli, dataWorkspace } from "../../../helpers/workstream-fixture.mjs";

import { arcFromWire, lineFromWire } from "../../../../src/scripts/lib/workstream-wire.ts";
const lib = await import("../../../../src/scripts/lib/migration.ts");
const { MIGRATIONS } = await import("../../../../src/scripts/lib/migrations/index.ts");
const { applyMigrations, ledgerOf, readLedger, record, standings, windowStartLines } = lib;

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const OLD = ".spndevex/workstreams/open/031-probe";
/** A workspace with no ledger, holding one open workstream whose arc is still Markdown and whose preview sits in `previews/`. */
const unmigrated = (name) => workspace(name, {
  [`${OLD}/approach.html`]: "<h1>031</h1>\n",
  [`${OLD}/arcs/N001-probe.md`]: "# N001 — the probe\n\nStatus: **RUNNING**\n",
  [`${OLD}/notes/N001/previews/probe-preview.html`]: "<p>the probe</p>\n",
}, [], { migrated: false });
/** A workspace with no ledger whose one workstream is kept as data already. */
const current = (name) => workspace(name, {
  [`${OLD}/approach.html`]: "<h1>031</h1>\n",
  [`${OLD}/arcs/N001/state.json`]: "{}\n",
  [`${OLD}/notes/N001/preview.html`]: "<p>the probe</p>\n",
}, [], { migrated: false });

const [m001, m002, m003] = MIGRATIONS;

console.log("=== the plugin's migrations");
{
  ok("the plugin ships 001 first, with a version, one sentence and steps", m001.id === "001" && /^\d+\.\d+\.\d+$/.test(m001.version) && m001.changed.endsWith(".") && m001.steps.length > 0);
  const ids = MIGRATIONS.map((one) => one.id);
  ok("every id is three digits, used once, in order", ids.every((id) => /^\d{3}$/.test(id)) && new Set(ids).size === ids.length && ids.join() === [...ids].sort().join());
}

console.log("\n=== an empty ledger, and 001's check finding old shapes → pending");
{
  const root = unmigrated("empty-ledger");
  const [one] = standings(root, MIGRATIONS);
  ok("001 is pending", one.state === "pending", JSON.stringify(one.state));
  ok("its check names the Markdown arc and the previews folder",
    one.found.some((place) => place === "open/031-probe: 1 arc(s) kept as Markdown under arcs/") && one.found.includes("open/031-probe/notes/N001/previews/"), one.found.join(" | "));
  const lines = windowStartLines(root, MIGRATIONS);
  ok("the window's start names it, what changed, and its steps", lines[0].startsWith("- **001**") && lines.some((line) => /^  1\. /.test(line)), lines.join("\n"));
  ok("an absent ledger is an empty one, and reading it writes nothing", readLedger(root).entries.length === 0 && !existsSync(ledgerOf(root)));
}

console.log("\n=== applied → recorded, and never pending again");
{
  const root = unmigrated("applied");
  const when = new Date(2026, 9, 18, 10, 20);
  const entry = record(root, m001, "agent", when);
  const line = JSON.parse(readFileSync(ledgerOf(root), "utf8").trim());
  ok("the ledger gains one line: plugin, id, version, when, who and how",
    line.plugin === "spn-devex" && line.id === "001" && line.version === m001.version && /^2026-10-18T10:20[+-]\d\d:\d\d$/.test(line.at) && Date.parse(line.at) === when.getTime() && line.by && line.how === "agent", JSON.stringify(line));
  ok("recording hands back the same line", entry.id === line.id && entry.at === line.at);
  const [one] = standings(root, MIGRATIONS);
  ok("001 stands applied, though its old shapes are still on disk: a recorded migration is not checked again", one.state === "applied" && one.found.length === 0);
  ok("the window's start says nothing of it", windowStartLines(root, [m001]).length === 0 && !windowStartLines(root, MIGRATIONS).some((line) => line.includes("001")));
  let refused = "";
  try { record(root, m001, "agent"); } catch (thrown) { refused = thrown.message; }
  ok("red: recording it twice is refused", /recorded already/.test(refused), refused);
}

console.log("\n=== 007 — a planning job is never a step: it leaves a decided arc's steps for one line on its log");
{
  const m007 = MIGRATIONS.find((one) => one.id === "007");
  ok("the plugin ships 007 seventh, with a version, one sentence and a script",
    MIGRATIONS[6]?.id === "007" && /^\d+\.\d+\.\d+$/.test(m007?.version ?? "") && m007.changed.endsWith(".") && typeof m007.script === "function");
  const { root, ws } = await dataWorkspace("planning-rows-007");
  const step = (arc, id, kind, state, extra = {}) => ({ id, parent: arc, title: `${kind} ${id}`, kind, repo: "spn-x", work: "CODE", state, ...extra });
  const preview = (arc, id, state) => step(arc, id, "change", state, { title: `The code preview, notes/${arc}/preview.html: the diffs` });
  const put2 = (data) => {
    mkdirSync(join(ws, "arcs", data.arc), { recursive: true });
    writeFileSync(join(ws, "arcs", data.arc, "state.json"), `${JSON.stringify(data, null, 2)}\n`);
  };
  const arc = (id, status, rows) => ({ ...arcData(rows), arc: id, subject: `arc-${id.toLowerCase()}`, status, preview: `notes/${id}/preview.html` });
  // N002: a landed question row ahead of build steps that have not started. N003: the same, by a title naming the preview,
  // and a step that waits on it. N004: a build step has landed. N005: never decided. N006: a question row still waiting.
  put2(arc("N002", "DECIDED", [step("N002", "0", "question", "landed"), step("N002", "1", "change", "ready")]));
  put2(arc("N003", "DECIDED", [preview("N003", "0", "landed"), step("N003", "1", "change", "waiting", { blockedBy: ["0"] })]));
  put2(arc("N004", "DECIDED", [step("N004", "0", "question", "landed"), step("N004", "1", "change", "landed")]));
  put2(arc("N005", "PROPOSED", [step("N005", "0", "question", "landed"), step("N005", "1", "change", "ready")]));
  put2(arc("N006", "DECIDED", [step("N006", "0", "question", "waiting"), step("N006", "1", "change", "ready")]));
  const closed = join(root, ".spndevex/workstreams/closed/020-done/arcs/N001");
  mkdirSync(closed, { recursive: true });
  writeFileSync(join(closed, "state.json"), `${JSON.stringify(arc("N001", "DECIDED", [step("N001", "0", "question", "landed")]), null, 2)}\n`);
  const closedText = readFileSync(join(closed, "state.json"), "utf8");
  const read = (id) => arcFromWire(JSON.parse(readFileSync(join(ws, "arcs", id, "state.json"), "utf8")));
  const log = (id) => existsSync(join(ws, "arcs", id, "log.jsonl"))
    ? readFileSync(join(ws, "arcs", id, "log.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)) : [];
  const { arcStatus } = await import("../../../../src/scripts/lib/workstream.ts");
  const before = { n2: arcStatus(read("N002")), n3: arcStatus(read("N003")) };
  const found = m007.check(root);
  ok("red: 007 names the two decided arcs whose only started step is a planning row, and no other arc",
    found.length === 2 && found.some((line) => line.startsWith("open/031-probe/arcs/N002: row 0")) && found.some((line) => line.startsWith("open/031-probe/arcs/N003: row 0")), found.join(" | "));
  ok("red: before it, both arcs read RUNNING by the landed planning row", before.n2 === "RUNNING" && before.n3 === "RUNNING", JSON.stringify(before));
  const untouched = ["N004", "N005", "N006"].map((id) => readFileSync(join(ws, "arcs", id, "state.json"), "utf8"));
  const lines = m007.script(root);
  ok("each row leaves its arc's steps, by kind or by the title naming the preview, and the build steps stay",
    read("N002").rows.map((row) => row.id).join() === "1" && read("N003").rows.map((row) => row.id).join() === "1", JSON.stringify([read("N002").rows, read("N003").rows]));
  ok("a step that waited on the row no longer names it as a blocker", (read("N003").rows[0].blockedBy ?? []).length === 0, JSON.stringify(read("N003").rows));
  ok("green: both arcs now read DECIDED", arcStatus(read("N002")) === "DECIDED" && arcStatus(read("N003")) === "DECIDED" && read("N002").status === "DECIDED");
  ok("each row becomes one line on its arc's log, with the title it read",
    log("N002").filter((line) => line.kind === "discarded").length === 1 && log("N002").some((line) => line.kind === "discarded" && line.row === "0" && /plugin migration 007/.test(line.note) && line.note.includes("question 0"))
      && log("N003").some((line) => line.kind === "discarded" && line.note.includes("notes/N003/preview.html")), JSON.stringify([log("N002"), log("N003")]));
  ok("an arc with a landed build step, an arc never decided, a row not landed and a closed workstream stay as they are",
    ["N004", "N005", "N006"].every((id, at) => readFileSync(join(ws, "arcs", id, "state.json"), "utf8") === untouched[at])
      && readFileSync(join(closed, "state.json"), "utf8") === closedText && lines.length === 2, lines.join(" | "));
  const again = m007.script(root);
  ok("green: 007 then finds nothing, and a second run writes nothing", m007.check(root).length === 0 && again.length === 0 && log("N002").filter((line) => line.kind === "discarded").length === 1, again.join(" | "));
  const { arcFaults } = await import("../../../../src/scripts/lib/workstream-schema.ts");
  ok("every arc it wrote holds to the schema", ["N002", "N003"].every((id) => arcFaults(read(id)).length === 0), arcFaults(read("N002")).concat(arcFaults(read("N003"))).join("; "));
}

console.log("\n=== 008 — the switch folds into the debug node once spnutils has made .spndevex/state.json, and refuses before it");
{
  const m008 = MIGRATIONS.find((one) => one.id === "008");
  ok("the plugin ships 008 after 007, at 0.89.0, with a script and no steps",
    MIGRATIONS[7]?.id === "008" && m008?.version === "0.89.0" && m008.changed.endsWith(".") && typeof m008.script === "function" && !m008.steps?.length);
  const SWITCHES = ".spndevex/.debug/switches.json";
  const STATE = ".spndevex/state.json";
  const SPNUTILS = '{\n  "workspace": {\n    "name": "saasplane"\n  },\n  "workstreams": {\n    "lastNumber": 35\n  }';
  const REFUSAL = "Install Support 5.50.0 or later and run `spnutils workspace init <name>`; the switch moves into .spndevex/state.json after that.";

  const early = workspace("m008-early", { [SWITCHES]: '{"telemetry": true}\n' }, [], { migrated: false });
  ok("its check names the old file while it exists", m008.check(early).join() === `${SWITCHES} → the debug node of ${STATE}`, m008.check(early).join(" | "));
  const refused = m008.script(early);
  ok("with no state.json its script refuses in s3f's one line, and moves nothing",
    refused.join() === REFUSAL && readFileSync(join(early, SWITCHES), "utf8") === '{"telemetry": true}\n' && !existsSync(join(early, STATE)), refused.join(" | "));
  const walked = applyMigrations(early, MIGRATIONS, ["008"]);
  ok("so it stays pending: written, it is not recorded and says why",
    walked.code === 1 && walked.out.includes(`008 · ${REFUSAL}`) && walked.out.some((line) => line.startsWith("008 · not recorded"))
      && !readLedger(early).entries.some((entry) => entry.id === "008"), walked.out.join(" | "));
  ok("and the window's start still names it pending", windowStartLines(early, MIGRATIONS).some((line) => line.startsWith("- **008**")), windowStartLines(early, MIGRATIONS).join(" | "));

  const ready = workspace("m008-fold", { [SWITCHES]: '{"telemetry": true}\n', [STATE]: `${SPNUTILS}\n}\n` }, [], { migrated: false });
  const folded = applyMigrations(ready, MIGRATIONS, ["008"]);
  const text = readFileSync(join(ready, STATE), "utf8");
  ok("once spnutils has made the file, the switch folds into debug and the old file is deleted",
    folded.code === 0 && JSON.parse(text).debug?.telemetry === true && !existsSync(join(ready, SWITCHES)) && text.startsWith(`${SPNUTILS},\n`), `${folded.out.join(" | ")} · ${text}`);
  ok("its line says what moved, and it is recorded by its script",
    folded.out.includes(`008 · ${SWITCHES} → ${STATE}, the debug node (telemetry on; the old file is deleted)`) && folded.out.includes("008 · recorded · by its script")
      && m008.check(ready).length === 0, folded.out.join(" | "));

  const both = workspace("m008-both", { [SWITCHES]: '{"telemetry": true}\n', [STATE]: `${SPNUTILS},\n  "debug": {\n    "telemetry": false\n  }\n}\n` }, [], { migrated: false });
  const kept = m008.script(both);
  ok("a debug node already there wins over the old file, which is deleted",
    JSON.parse(readFileSync(join(both, STATE), "utf8")).debug.telemetry === false && !existsSync(join(both, SWITCHES))
      && kept.join() === `${SWITCHES} deleted — ${STATE} holds a debug node already, and it is kept (telemetry off)`, kept.join(" | "));
}

console.log("\n=== 009 — an open workstream's approach page and previews move to shared styles 1.11.0, and a closed one stays");
{
  const { moveToTarget } = await import("../../../../src/scripts/lib/migrations/009-styles-1-11.ts");
  const m009 = MIGRATIONS.find((one) => one.id === "009");
  ok("the plugin ships 009 after 008, with a script and no steps",
    MIGRATIONS[8]?.id === "009" && /^\d+\.\d+\.\d+$/.test(m009?.version) && m009.changed.endsWith(".") && typeof m009.script === "function" && !m009.steps?.length);
  const ADDRESS = "https://saasplane.github.io/spn-claude-marketplace/assets/docs/";
  const page = (version) => `<!doctype html>\n<link rel="stylesheet" href="${ADDRESS}${version}/sds-docs.css" integrity="sha384-old" crossorigin="anonymous">\n<p>caf\u00e9</p>\n<script src="${ADDRESS}${version}/sds-docs.js" integrity="sha384-old" crossorigin="anonymous"></script>\n`;
  const styles = join(BASE, "m009-styles");
  mkdirSync(styles, { recursive: true });
  writeFileSync(join(styles, "integrity.json"), JSON.stringify({ "1.11.0": { "sds-docs.css": "sha384-css", "sds-docs.js": "sha384-js", "sds-index.js": "sha384-index" } }));
  const WS = ".spndevex/workstreams";
  const root = workspace("m009", {
    [`${WS}/open/031-probe/approach.html`]: page("1.9.0"),
    [`${WS}/open/031-probe/notes/N001/preview.html`]: page("1.9.0"),
    [`${WS}/open/032-later/approach.html`]: page("1.11.0"),
    [`${WS}/closed/020-done/approach.html`]: page("1.9.0"),
  }, [], { migrated: false });
  ok("its check names the open page and the preview on 1.9.0, and not the 1.11.0 page nor the closed one",
    m009.check(root).length === 2 && m009.check(root).every((place) => place.startsWith("open/031-probe/")), m009.check(root).join(" | "));
  const said = moveToTarget(root, styles);
  const read = (path) => readFileSync(join(root, WS, path), "utf8");
  ok("[MKT.SCRIPTS.386] red: the script moves both to 1.11.0 with its hashes, and leaves the rest as it was",
    said.length === 2 && read("open/031-probe/approach.html") === page("1.11.0").replace(/sha384-old(?=" crossorigin="anonymous">)/, "sha384-css").replace(/sha384-old/, "sha384-js")
      && read("open/031-probe/notes/N001/preview.html").includes(`${ADDRESS}1.11.0/sds-docs.js" integrity="sha384-js"`)
      && read("open/032-later/approach.html") === page("1.11.0") && read("closed/020-done/approach.html") === page("1.9.0"), said.join(" | "));
  ok("[MKT.SCRIPTS.387] a second run changes nothing, and the check finds nothing", moveToTarget(root, styles).length === 0 && m009.check(root).length === 0);
  const bare = workspace("m009-bare", { [`${WS}/open/031-probe/approach.html`]: page("1.9.0") }, [], { migrated: false });
  ok("where 1.11.0 has no hash it refuses and moves nothing",
    moveToTarget(bare, join(BASE, "empty-styles")).length === 1 && readFileSync(join(bare, WS, "open/031-probe/approach.html"), "utf8") === page("1.9.0"));
}

console.log("\n=== a check that finds nothing → recorded without work");
{
  const root = current("nothing-to-do");
  const [one] = standings(root, MIGRATIONS);
  ok("001 has nothing to do where the workstream is kept as data", one.state === "nothing to do", one.state);
  ok("the window's start says so in one line, naming the command that records it",
    windowStartLines(root, MIGRATIONS).join("\n") === "- 001, 002, 003, 004, 005, 006, 007, 008, 009, 010, 011, 012: the check finds nothing in the old shape — `spn-devex plugin migration write 001 002 003 004 005 006 007 008 009 010 011 012` records it, with nothing to do.",
    windowStartLines(root, MIGRATIONS).join("\n"));
  const applied = applyMigrations(root, MIGRATIONS, ["001"]);
  const line = JSON.parse(readFileSync(ledgerOf(root), "utf8").trim());
  ok("writing it records it with nothing to do", applied.code === 0 && line.how === "nothing to do" && applied.out.join() === "001 · recorded · nothing to do", applied.out.join(" | "));
  const again = applyMigrations(root, MIGRATIONS, ["001"]);
  ok("writing it again says it is applied, and adds no line",
    again.code === 0 && /^001 · applied already/.test(again.out[0]) && readFileSync(ledgerOf(root), "utf8").trim().split("\n").length === 1, again.out.join(" | "));
}

console.log("\n=== 002 — an arc's notes folder holds the five, and nothing else");
{
  ok("the plugin ships 002 second, with a version, one sentence and steps", m002.id === "002" && /^\d+\.\d+\.\d+$/.test(m002.version) && m002.changed.endsWith(".") && m002.steps.length > 0);
  const root = workspace("notes-tree", {
    [`${OLD}/arcs/N001/state.json`]: "{}\n",
    [`${OLD}/notes/N001/preview.html`]: "<p>the probe</p>\n",
    [`${OLD}/notes/N001/plan.md`]: "# plan\n",
    [`${OLD}/notes/N001/shots/rail.png`]: "png",
    [`${OLD}/notes/N001/parked-cards.md`]: "# parked\n",
    [`${OLD}/notes/N001/samples/looks/a.png`]: "png",
    ".spndevex/workstreams/closed/020-done/notes/N001/shots/a.png": "png",
  }, [], { migrated: false });
  const [, two] = standings(root, MIGRATIONS);
  ok("red: 002 is pending, and its check names each stray with where it belongs",
    two.state === "pending" && two.found.length === 2 && two.found.some((place) => place.startsWith("open/031-probe/notes/N001/shots/ → `samples/`"))
      && two.found.some((place) => /^open\/031-probe\/notes\/N001\/parked-cards\.md → .*questions\.jsonl/.test(place)), two.found.join(" | "));
  ok("a closed workstream is never read", !two.found.some((place) => place.includes("020-done")));
  ok("its steps fold card files into questions.jsonl after a check for duplicates, and rewrite links first",
    m002.steps.some((step) => /duplicate/.test(step) && /question raise/.test(step)) && m002.steps.some((step) => /move table/.test(step) && /links?/.test(step)));
  const owed = applyMigrations(root, MIGRATIONS, ["002"], true);
  ok("red: write 002 refuses while 001 is pending, and 001 has nothing to do here so it is recorded as it passes, and 002 is not",
    owed.code === 1 && owed.out[0] === "001 · recorded · nothing to do" && owed.out.some((line) => line.startsWith("002 · not recorded")), owed.out.join(" | "));
  renameSync(join(root, OLD, "notes/N001/shots"), join(root, OLD, "notes/N001/samples/shots"));
  rmSync(join(root, OLD, "notes/N001/parked-cards.md"));
  const done = applyMigrations(root, MIGRATIONS, ["002"], true);
  ok("green: once folded, write 002 --steps-done records it as the agent's work", done.code === 0 && done.out.join() === "002 · recorded · by the agent's steps", done.out.join(" | "));
}

console.log("\n=== 002 — each arc's address, goal and name file, and the levels above the arc folders");
{
  const { root, ws } = await dataWorkspace("address-002");
  const page = join(ws, "approach.html");
  writeFileSync(page, readFileSync(page, "utf8").replace('<tr id="N001" ', "<tr ")
    .replace('<a href="notes/N001/preview.html">the probe</a>', '<a href="notes/N001/preview.html">the probe</a> &middot; <a href="arcs/N001/state.json">the arc</a>'));
  writeFileSync(join(ws, "notes", "N001", "preview.html"), '<p><a href="../../arcs/N001/state.json">arcs/N001/state.json</a></p>\n');
  writeFileSync(join(ws, "arcs", "N001", "state.json"), JSON.stringify({ ...arcData(), goal: null, subject: "the-probe-of-everything" }, null, 2));
  writeFileSync(join(ws, "notes", "ideation.md"), "# how it arrived\n");
  const found = m002.check(root);
  const says = (pattern) => found.some((place) => pattern.test(place));
  ok("red: 002 names the arc with no goal, from its plan's What done means", says(/^open\/031-probe\/arcs\/N001: no goal → `row write N001 --goal/), found.join(" | "));
  ok("red: a long subject is a finding for the workstream's own window, never renamed", says(/subject `the-probe-of-everything` is 4 words.* own window, never shortened by guessing/), found.join(" | "));
  ok("red: the name file not the commands'", says(/arcs\/N001\/the-probe-of-everything\.md: not as the commands write it/), found.join(" | "));
  ok("red: the Cycles row with no id", says(/N001's Cycles row carries no `id="N001"`/), found.join(" | "));
  ok("red: each page linking an arc's state.json, by its count", says(/^open\/031-probe\/approach\.html: 1 link\(s\)/) && says(/^open\/031-probe\/notes\/N001\/preview\.html: 1 link\(s\)/), found.join(" | "));
  ok("red: a note loose at notes/ goes to the first open arc's plan", says(/^open\/031-probe\/notes\/ideation\.md → a section of `notes\/N001\/plan\.md`/), found.join(" | "));
  ok("its steps rewrite the links to the address, fill the goal and run cycles write",
    m002.steps.some((step) => /approach\.html#N<nnn>/.test(step) && /state\.json/.test(step)) && m002.steps.some((step) => /--goal/.test(step)) && m002.steps.some((step) => /docs cycles write/.test(step)));
  writeFileSync(page, readFileSync(page, "utf8").replace(' &middot; <a href="arcs/N001/state.json">the arc</a>', ""));
  writeFileSync(join(ws, "notes", "N001", "preview.html"), '<p><a href="../../approach.html#N001">approach.html#N001</a></p>\n');
  rmSync(join(ws, "notes", "ideation.md"));
  cli(root, ["workstream", "arc", "edit", "031/N001", "--goal", "the probe is answered", "--subject", "probe"]);
  cli(root, ["docs", "cycles", "write", "031"]);
  ok("green: links rewritten, goal and short subject written, cycles write run — 002 finds nothing", m002.check(root).length === 0, m002.check(root).join(" | "));
}

console.log("\n=== 003 — a preview's header shows the arc's status");
{
  ok("the plugin ships 003 third, with a version, one sentence and a script", m003.id === "003" && /^\d+\.\d+\.\d+$/.test(m003.version) && m003.changed.endsWith(".") && typeof m003.script === "function");
  const { root, ws } = await dataWorkspace("statuses-003");
  const preview = join(ws, "notes", "N001", "preview.html");
  const old = `<header class="sds-masthead"><div class="sds-eyebrow"><span class="sds-line"><span class="sds-label">Type:</span> <span class="sds-badge sds-type">Preview</span><span class="sds-separator">|</span><span class="sds-label">Arc:</span> <span class="sds-badge">N001</span><span class="sds-state"><span class="sds-label">Status:</span> <span class="sds-badge sds-status sds-decided">DECIDED</span></span></span></div><h1>Probe</h1></header>\n`;
  writeFileSync(preview, old);
  mkdirSync(join(root, ".spndevex/workstreams/closed/020-done/notes/N001"), { recursive: true });
  writeFileSync(join(root, ".spndevex/workstreams/closed/020-done/notes/N001/preview.html"), old);
  const found = m003.check(root);
  ok("red: 003 names the preview whose header shows its own status, not the arc's", found.length === 1 && found[0] === "open/031-probe/notes/N001/preview.html: its header does not show the arc's status → the arc's commands write it", found.join(" | "));
  const lines = m003.script(root);
  ok("its script writes it, and names the preview", lines.join() === "open/031-probe/notes/N001/preview.html: wrote the arc's status", lines.join(" | "));
  ok("green: 003 then finds nothing", m003.check(root).length === 0, m003.check(root).join(" | "));
  ok("the preview reads Status DECIDED, the arc's own, linking its row, and its Arc fact is the linked badge after the type",
    readFileSync(preview, "utf8").includes(`<span class="sds-line"><span class="sds-label">Type:</span> <span class="sds-badge sds-type">Preview</span><span class="sds-separator">|</span><span class="sds-label">Arc:</span> <a class="sds-badge" href="../../approach.html#N001">N001</a><span class="sds-separator">|</span><span class="sds-label">Progress:</span> <span class="sds-progress sds-step-1"><span class="sds-chip-bar"><i style="--share:0%"></i></span> 0 of 2 landed</span><span class="sds-state"><span class="sds-label">Status:</span> <a class="sds-badge sds-status sds-decided" href="../../approach.html#N001">DECIDED</a></span></span>`), readFileSync(preview, "utf8"));
  ok("a closed workstream's preview stays as it closed", readFileSync(join(root, ".spndevex/workstreams/closed/020-done/notes/N001/preview.html"), "utf8") === old);
}

console.log("\n=== 004 — every row of an arc at PROPOSED, and every row landed before an arc's go, is a design row");
{
  const m004 = MIGRATIONS.find((one) => one.id === "004");
  ok("the plugin ships 004 fourth, with a version, one sentence and a script",
    MIGRATIONS[3]?.id === "004" && /^\d+\.\d+\.\d+$/.test(m004?.version ?? "") && m004.changed.endsWith(".") && typeof m004.script === "function");
  const { root, ws } = await dataWorkspace("design-rows-004");
  const proposed = { ...arcData([
    { id: "1", parent: "N002", title: "read the code", kind: "change", state: "landed" },
    { id: "2", parent: "N002", title: "draw the preview", kind: "fix", state: "running" },
    { id: "3", parent: "N002", title: "a design row already", kind: "design", state: "waiting" },
  ]), arc: "N002", subject: "second", status: "PROPOSED" };
  mkdirSync(join(ws, "arcs", "N002"), { recursive: true });
  writeFileSync(join(ws, "arcs", "N002", "state.json"), `${JSON.stringify(proposed, null, 2)}\n`);
  const backlog = join(root, ".spndevex/workstreams/backlog/032-later/arcs/N001");
  mkdirSync(backlog, { recursive: true });
  writeFileSync(join(backlog, "state.json"), `${JSON.stringify({ ...arcData(), status: "PROPOSED" }, null, 2)}\n`);
  const closed = join(root, ".spndevex/workstreams/closed/020-done/arcs/N001");
  mkdirSync(closed, { recursive: true });
  const closedText = `${JSON.stringify({ ...arcData(), status: "PROPOSED" }, null, 2)}\n`;
  writeFileSync(join(closed, "state.json"), closedText);
  // An arc past its go: rows 1 and 2 landed before it (2 was added landed), row 3 after it.
  const running = { ...arcData([
    { id: "1", parent: "N003", title: "the preview", kind: "change", state: "landed" },
    { id: "2", parent: "N003", title: "the record read", kind: "change", state: "landed" },
    { id: "3", parent: "N003", title: "the book", kind: "change", state: "landed" },
    { id: "4", parent: "N003", title: "the plugin", kind: "change", state: "waiting" },
  ]), arc: "N003", subject: "third", status: "RUNNING" };
  mkdirSync(join(ws, "arcs", "N003"), { recursive: true });
  writeFileSync(join(ws, "arcs", "N003", "state.json"), `${JSON.stringify(running, null, 2)}\n`);
  const line = (kind, note, row = null) => JSON.stringify({ at: "2026-10-23T19:00+05:30", kind, row, note });
  writeFileSync(join(ws, "arcs", "N003", "log.jsonl"), `${[line("opened", "opened as PROPOSED"), line("landed", "waiting → landed", "1"), line("added", "the record read", "2"),
    line("status", "the developer: good to go"), line("added", "the book", "3"), line("landed", "running → landed", "3"), line("status", "DECIDED → RUNNING · row 3 running")].join("\n")}\n`);
  // An arc opened at DECIDED: row 1 built then; reopened, row 2 landed while it read PROPOSED, and its go came after.
  const reopened = { ...arcData([
    { id: "1", parent: "N004", title: "built at first", kind: "change", state: "landed" },
    { id: "2", parent: "N004", title: "the next batch's preview", kind: "change", state: "landed" },
  ]), arc: "N004", subject: "fourth", status: "RUNNING" };
  mkdirSync(join(ws, "arcs", "N004"), { recursive: true });
  writeFileSync(join(ws, "arcs", "N004", "state.json"), `${JSON.stringify(reopened, null, 2)}\n`);
  writeFileSync(join(ws, "arcs", "N004", "log.jsonl"), `${[line("opened", "opened as DECIDED"), line("landed", "running → landed", "1"), line("status", "DECIDED → LANDED"),
    line("status", "LANDED → PROPOSED · the next batch"), line("landed", "running → landed", "2"), line("status", "PROPOSED → DECIDED · the developer: go")].join("\n")}\n`);
  const decidedBefore = readFileSync(join(ws, "arcs", "N001", "state.json"), "utf8");
  const found = m004.check(root);
  ok("red: 004 names each PROPOSED arc in open and backlog with rows not design, and each arc with rows landed before its go, by their count",
    found.length === 4 && found.includes("open/031-probe/arcs/N002: 2 row(s) at PROPOSED not design → design") && found.includes("backlog/032-later/arcs/N001: 2 row(s) at PROPOSED not design → design")
      && found.includes("open/031-probe/arcs/N003: 2 row(s) landed before the go not design → design")
      && found.includes("open/031-probe/arcs/N004: 1 row(s) landed before the go not design → design"), found.join(" | "));
  const lines = m004.script(root);
  const rows = arcFromWire(JSON.parse(readFileSync(join(ws, "arcs", "N002", "state.json"), "utf8"))).rows;
  ok("its script gives every row of those arcs the kind design, and nothing else changes",
    lines.length === 4 && rows.every((row) => row.kind === "design") && rows.map((row) => row.state).join() === "landed,running,waiting" && rows.map((row) => row.title).join() === "read the code,draw the preview,a design row already", lines.join(" | "));
  const third = arcFromWire(JSON.parse(readFileSync(join(ws, "arcs", "N003", "state.json"), "utf8")));
  ok("a row landed before the arc's first move out of PROPOSED takes design, one added landed included; one landed after it and one not landed keep their kind",
    third.rows.map((row) => row.kind).join() === "design,design,change,change" && third.status === "RUNNING", JSON.stringify(third.rows));
  const fourth = arcFromWire(JSON.parse(readFileSync(join(ws, "arcs", "N004", "state.json"), "utf8")));
  ok("only a row landed while the arc read PROPOSED takes design: one built while an arc opened at DECIDED ran keeps its kind",
    fourth.rows.map((row) => row.kind).join() === "change,design", JSON.stringify(fourth.rows));
  ok("an arc whose log shows no move out of PROPOSED, and a closed workstream, stay as they are",
    readFileSync(join(ws, "arcs", "N001", "state.json"), "utf8") === decidedBefore && readFileSync(join(closed, "state.json"), "utf8") === closedText);
  const second = readFileSync(join(ws, "arcs", "N002", "state.json"), "utf8");
  const thirdText = readFileSync(join(ws, "arcs", "N003", "state.json"), "utf8");
  const again = m004.script(root);
  ok("green: 004 then finds nothing, and a second run writes nothing",
    m004.check(root).length === 0 && again.length === 0 && readFileSync(join(ws, "arcs", "N002", "state.json"), "utf8") === second
      && readFileSync(join(ws, "arcs", "N003", "state.json"), "utf8") === thirdText, again.join(" | "));
}

console.log("\n=== 005 — no row writes a plan, and the stamp follows the arc's goal, title and repositories");
{
  const m005 = MIGRATIONS.find((one) => one.id === "005");
  ok("the plugin ships 005 fifth, with a version, one sentence and a script",
    MIGRATIONS[4]?.id === "005" && /^\d+\.\d+\.\d+$/.test(m005?.version ?? "") && m005.changed.endsWith(".") && typeof m005.script === "function");
  const { createHash } = await import("node:crypto");
  const rowsStamp = (data) => createHash("sha256").update(JSON.stringify([...data.rows].map((row) => [row.id, row.title])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))).digest("hex").slice(0, 12);
  const planRow = { id: "0", parent: "N001", title: "write notes/N001/plan.md: the pins, the commands", kind: "change", repo: "—", work: "DOCS", state: "waiting" };
  const rows = [planRow, ...arcData().rows.map((row) => ({ ...row, blockedBy: row.id === "1" ? ["0"] : row.blockedBy }))];
  const data = { ...arcData(rows) };
  const { root, ws } = await dataWorkspace("lean-005", { rows, stamp: rowsStamp(data) });
  const landedPlan = { ...arcData([{ ...planRow, parent: "N002", state: "landed" }]), arc: "N002", subject: "second", status: "RUNNING" };
  mkdirSync(join(ws, "arcs", "N002"), { recursive: true });
  writeFileSync(join(ws, "arcs", "N002", "state.json"), `${JSON.stringify(landedPlan, null, 2)}\n`);
  const closed = join(root, ".spndevex/workstreams/closed/020-done/arcs/N001");
  mkdirSync(closed, { recursive: true });
  writeFileSync(join(closed, "state.json"), `${JSON.stringify(data, null, 2)}\n`);
  const closedText = readFileSync(join(closed, "state.json"), "utf8");
  const found = m005.check(root);
  ok("red: 005 names the arc whose row 0 writes the plan and whose Cycles row carries the stamp of its rows",
    found.length === 1 && found[0] === "open/031-probe/arcs/N001: row 0 writes plan.md → discarded · a stamp of its rows → its goal, title and repositories", found.join(" | "));
  const lines = m005.script(root);
  const after = arcFromWire(JSON.parse(readFileSync(join(ws, "arcs", "N001", "state.json"), "utf8")));
  const { arcStamp, stampsOn } = await import("../../../../src/scripts/lib/workstream.ts");
  const page = readFileSync(join(ws, "approach.html"), "utf8");
  ok("its script takes row 0 out, and out of every blockedBy that named it",
    !after.rows.some((row) => row.id === "0") && after.rows.find((row) => row.id === "1").blockedBy.length === 0, JSON.stringify(after.rows));
  ok("the arc's log keeps the row's words in one discarded line",
    readFileSync(join(ws, "arcs", "N001", "log.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line))
      .some((line) => line.kind === "discarded" && line.row === "0" && line.note.includes("write notes/N001/plan.md")));
  ok("the Plan row is restamped from the arc's goal, title and repositories", stampsOn(page).get("N001")?.stamp === arcStamp(after), lines.join(" | "));
  ok("a plan row that landed, and a closed workstream, stay as they are",
    arcFromWire(JSON.parse(readFileSync(join(ws, "arcs", "N002", "state.json"), "utf8"))).rows.some((row) => row.id === "0")
      && readFileSync(join(closed, "state.json"), "utf8") === closedText);
  const { checkWorkstream } = await import("../../../../src/scripts/checks/workstream-state.ts");
  ok("the arc it migrated is whole to the state check", !checkWorkstream(ws).some((one) => one.arc === "N001"), JSON.stringify(checkWorkstream(ws)));
  const again = m005.script(root);
  ok("green: 005 then finds nothing, and a second run writes nothing", m005.check(root).length === 0 && again.length === 0, again.join(" | "));
}

console.log("\n=== 006 — the state's version 2: the developer's words stored, the rest worked out, and no design kind");
{
  const m006 = MIGRATIONS.find((one) => one.id === "006");
  ok("the plugin ships 006 sixth, with a version, one sentence and a script",
    MIGRATIONS[5]?.id === "006" && /^\d+\.\d+\.\d+$/.test(m006?.version ?? "") && m006.changed.endsWith(".") && typeof m006.script === "function");
  const { root, ws } = await dataWorkspace("stored-status-006");
  const v1 = (id, status, rows, extra = {}) => ({ ...arcData(rows), schemaVersion: 1, arc: id, subject: `arc-${id.toLowerCase()}`, status, ...extra });
  const put1 = (data) => {
    mkdirSync(join(ws, "arcs", data.arc), { recursive: true });
    writeFileSync(join(ws, "arcs", data.arc, "state.json"), `${JSON.stringify(data, null, 2)}\n`);
  };
  const step = (arc, id, kind, state, extra = {}) => ({ id, parent: arc, title: `${kind} ${id}`, kind, repo: "spn-x", work: "CODE", state, ...extra });
  put1(v1("N002", "HELD", [step("N002", "1", "change", "landed"), step("N002", "2", "change", "waiting")], { reason: "waits on q4" }));
  put1(v1("N003", "PART-LANDED", [step("N003", "1", "change", "landed"), step("N003", "2", "change", "waiting")]));
  put1(v1("N004", "PROPOSED", [step("N004", "1", "design", "landed"), step("N004", "2", "design", "waiting"), step("N004", "3", "change", "waiting", { blockedBy: ["2"] })]));
  put1(v1("N005", "DECIDED", [step("N005", "1", "design", "landed"), step("N005", "2", "design", "waiting")]));
  const closed = join(root, ".spndevex/workstreams/closed/020-done/arcs/N001");
  mkdirSync(closed, { recursive: true });
  writeFileSync(join(closed, "state.json"), `${JSON.stringify(v1("N001", "HELD", [], { reason: "x" }), null, 2)}\n`);
  const closedText = readFileSync(join(closed, "state.json"), "utf8");
  const current = readFileSync(join(ws, "arcs", "N001", "state.json"), "utf8");
  const found = m006.check(root);
  ok("red: 006 names each arc not at version 2, with what bringing it over changes, and no arc at version 2",
    found.length === 4 && found.some((line) => line.startsWith("open/031-probe/arcs/N002: HELD → DECIDED, its reason kept as the wait"))
      && found.some((line) => line.startsWith("open/031-probe/arcs/N003: PART-LANDED → DECIDED, which the steps work out as RUNNING"))
      && found.some((line) => line.includes("arcs/N004: 2 design row(s) became change · version 1 → 2"))
      && !found.some((line) => line.includes("arcs/N001")), found.join(" | "));
  const lines = m006.script(root);
  const read = (id) => arcFromWire(JSON.parse(readFileSync(join(ws, "arcs", id, "state.json"), "utf8")));
  ok("HELD becomes DECIDED with its reason as the wait, at version 2",
    read("N002").status === "DECIDED" && read("N002").wait === "waits on q4" && read("N002").reason === null && read("N002").schemaVersion === 2, JSON.stringify(read("N002")));
  ok("PART-LANDED becomes DECIDED, which the steps work out as RUNNING", read("N003").status === "DECIDED", JSON.stringify(read("N003")));
  // MEASURED on this workspace, 2026-10-26: version 1 gave the design kind to every row of a PROPOSED arc, and 52 of
  // them in 022, 026 and 031 were build steps written before the go. So no row leaves the steps.
  ok("on an arc never decided every design row stays, a change that starts at the go, and its blockers stay",
    read("N004").rows.map((row) => `${row.id}:${row.kind}:${row.state}`).join() === "1:change:landed,2:change:waiting,3:change:waiting"
      && read("N004").rows[2].blockedBy.join() === "2", JSON.stringify(read("N004").rows));
  ok("on a decided arc every design row becomes change, landed or not", read("N005").rows.every((row) => row.kind === "change") && read("N005").rows.length === 2);
  const log = (id) => existsSync(join(ws, "arcs", id, "log.jsonl"))
    ? readFileSync(join(ws, "arcs", id, "log.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)) : [];
  ok("each status moved is one status line in the log, and no row is discarded",
    !log("N004").some((line) => line.kind === "discarded")
      && log("N002").some((line) => line.kind === "status" && line.note === "HELD → DECIDED · plugin migration 006 · wait: waits on q4"), JSON.stringify([log("N004"), log("N002")]));
  ok("an arc at version 2 and a closed workstream stay as they are",
    readFileSync(join(ws, "arcs", "N001", "state.json"), "utf8") === current && readFileSync(join(closed, "state.json"), "utf8") === closedText);
  const again = m006.script(root);
  ok("green: 006 then finds nothing, and a second run writes nothing", m006.check(root).length === 0 && again.length === 0, again.join(" | "));
  const { arcFaults } = await import("../../../../src/scripts/lib/workstream-schema.ts");
  ok("every arc it brought over holds to the version 2 schema", ["N002", "N003", "N004", "N005"].every((id) => arcFaults(read(id)).length === 0),
    ["N002", "N003", "N004", "N005"].map((id) => arcFaults(read(id)).join("; ")).join(" | "));
  void lines;
}

console.log("\n=== a broken ledger → reported, never written over");
{
  const root = unmigrated("broken");
  const broken = `${JSON.stringify({ plugin: "spn-devex", id: "001", version: "0.40.0", at: "x", by: "y", how: "agent" })}\n{ not json\n`;
  writeFileSync(ledgerOf(root), broken, "utf8");
  const ledger = readLedger(root);
  ok("the bad line is a fault, by its line number", ledger.faults.length === 1 && /line 2 is not JSON/.test(ledger.faults[0]), ledger.faults.join(" | "));
  const applied = applyMigrations(root, MIGRATIONS, ["001"]);
  ok("red: write stops, exit 1, and says nothing was written", applied.code === 1 && applied.err.at(-1) === "Nothing was written.", applied.err.join(" | "));
  ok("the ledger's bytes are as they were", readFileSync(ledgerOf(root), "utf8") === broken);
  let refused = "";
  try { record(root, m001, "agent"); } catch (thrown) { refused = thrown.message; }
  ok("red: the library refuses to append to it too", /does not read/.test(refused) && readFileSync(ledgerOf(root), "utf8") === broken, refused);
  ok("the window's start reports it as a needs-you", /The ledger .* does not read.*needs-you/.test(windowStartLines(root, MIGRATIONS)[0]));
  writeFileSync(ledgerOf(root), `${JSON.stringify({ plugin: "spn-devex", id: "1", version: "0.40.0", at: "x", by: "y", how: "by hand" })}\n`, "utf8");
  const shape = readLedger(root).faults.join(" | ");
  ok("red: a line that parses and breaks the format is a fault too", /not three digits/.test(shape) && /`how` is `by hand`/.test(shape), shape);
}

console.log("\n=== a script, steps, and the id order");
{
  const root = workspace("made-up", {}, [], { migrated: false });
  const marker = join(root, "old.txt");
  writeFileSync(marker, "old\n", "utf8");
  const scripted = { id: "101", version: "9.0.0", changed: "The old file goes.",
    check: (at) => readFileSync(join(at, "old.txt"), "utf8") ? ["old.txt"] : [],
    script: (at) => { writeFileSync(join(at, "new.txt"), "new\n"); writeFileSync(join(at, "old.txt"), ""); return ["old.txt emptied into new.txt"]; } };
  const stepped = { id: "102", version: "9.0.0", changed: "The page is rewritten.", check: (at) => existsSync(join(at, "page-old.html")) ? ["page-old.html"] : [],
    steps: ["Rewrite the page.", "Remove page-old.html."] };
  writeFileSync(join(root, "page-old.html"), "<p>old</p>\n", "utf8");
  const set = [scripted, stepped];

  const early = applyMigrations(root, set, ["102"]);
  ok("red: a later migration named while an earlier one is pending is refused, and nothing is recorded",
    early.code === 1 && /101 is pending, and it applies before 102/.test(early.err.join()) && !existsSync(ledgerOf(root)), early.err.join(" | "));
  const run = applyMigrations(root, set, ["101"]);
  ok("a script migration runs its script, checks again, and is recorded by its script",
    run.code === 0 && run.out.includes("101 · old.txt emptied into new.txt") && readLedger(root).entries[0].how === "script", run.out.join(" | "));
  const owed = applyMigrations(root, set, ["102"]);
  ok("red: a steps migration whose check still finds the old shape is not recorded, and its steps are printed",
    owed.code === 1 && owed.out.some((line) => line === "    1. Rewrite the page.") && readLedger(root).entries.length === 1, owed.out.join(" | "));
  const window = windowStartLines(root, set).join("\n");
  ok("the window's start makes the steps the agent's first task", /\*\*102\*\*.*its steps are your first task/.test(window) && window.includes("  2. Remove page-old.html."), window);
  writeFileSync(join(root, "page-old.html"), "", "utf8");
  stepped.check = (at) => readFileSync(join(at, "page-old.html"), "utf8") ? ["page-old.html"] : [];
  const done = applyMigrations(root, set, ["102"], true);
  ok("once the steps are done, write --steps-done records it as the agent's work",
    done.code === 0 && readLedger(root).entries.length === 2 && readLedger(root).entries[1].how === "agent" && done.out.join() === "102 · recorded · by the agent's steps", done.out.join(" | "));
  const looked = { id: "104", version: "9.0.0", changed: "The preview is rewritten.", check: () => ["notes/N001/preview.html"], steps: ["Rewrite it."], needsYou: "every preview's Overview" };
  const needs = windowStartLines(root, [looked]).join("\n");
  ok("a rewrite that needs the developer's look is a needs-you, applied after the look",
    /\*\*104\*\*.*a needs-you: open your reply with it, naming what it rewrites \(every preview's Overview\)/.test(needs) && needs.includes("write 104 --steps-done"), needs);
  const throwing = { id: "103", version: "9.0.0", changed: "x.", check: () => { throw new Error("cannot read"); } };
  const [, , third] = standings(root, [...set, throwing]);
  ok("red: a check that throws is pending, never clean", third.state === "pending" && /could not run: cannot read/.test(third.found[0]), JSON.stringify(third));
}

console.log("\n=== 010 — a preview whose header is not what the commands write is rewritten, and a closed one stays");
{
  const m010 = MIGRATIONS.find((one) => one.id === "010");
  ok("[MKT.SCRIPTS.393] the plugin ships 010 after 009, at 0.105.0, with a script and no steps",
    MIGRATIONS[9]?.id === "010" && m010?.version === "0.105.0" && m010.changed.endsWith(".") && typeof m010.script === "function" && !m010.steps?.length);
  const { root, ws } = await dataWorkspace("headers-010");
  const preview = join(ws, "notes", "N001", "preview.html");
  const old = `<header class="sds-masthead"><div class="sds-eyebrow"><span class="sds-line"><span class="sds-label">Type:</span> <span class="sds-badge sds-type">Preview</span><span class="sds-separator">|</span><span class="sds-label">Arc:</span> <span class="sds-badge">N001</span><span class="sds-state"><span class="sds-label">Status:</span> <span class="sds-badge sds-status sds-decided">DECIDED</span></span></span></div><h1>Probe</h1></header>\n`;
  writeFileSync(preview, old);
  mkdirSync(join(root, ".spndevex/workstreams/closed/020-done/notes/N001"), { recursive: true });
  writeFileSync(join(root, ".spndevex/workstreams/closed/020-done/notes/N001/preview.html"), old);
  const found = m010.check(root);
  ok("[MKT.SCRIPTS.393] red: 010 names the open preview whose header is behind, and not the closed one", found.length === 1 && found[0].startsWith("open/031-probe/notes/N001/preview.html"), found.join(" | "));
  const lines = m010.script(root);
  ok("[MKT.SCRIPTS.393] its script has the arc's writer rewrite it", lines.length === 1 && readFileSync(preview, "utf8").includes("Progress:"), lines.join(" | "));
  ok("[MKT.SCRIPTS.393] green: 010 then finds nothing, and a second run writes nothing", m010.check(root).length === 0 && m010.script(root).length === 0);
  // A running arc keeps DECIDED stored while its rows run: its header reads RUNNING, as the arc's commands write it, and the check agrees.
  const stateFile = join(ws, "arcs", "N001", "state.json");
  const state = JSON.parse(readFileSync(stateFile, "utf8"));
  state.status = "DECIDED";
  state.rows = [...(state.rows ?? []), { id: "90", parent: "N001", title: "a running step", kind: "change", state: "running", repo: "spn-x", work: "CODE" }];
  writeFileSync(stateFile, JSON.stringify(state, null, 2));
  m010.script(root);
  ok("[MKT.SCRIPTS.393] a running arc whose header reads RUNNING is not named, though DECIDED is stored", m010.check(root).length === 0 && readFileSync(preview, "utf8").includes("RUNNING"), m010.check(root).join(" | "));
  ok("[MKT.SCRIPTS.393] a closed workstream's preview stays as it closed", readFileSync(join(root, ".spndevex/workstreams/closed/020-done/notes/N001/preview.html"), "utf8") === old);
}

console.log("\n=== 011 — the arcs table moves out of How's Cycles subsection into a Plan section after How, and a closed page stays");
{
  const m011 = MIGRATIONS.find((one) => one.id === "011");
  ok("[MKT.SCRIPTS.401] the plugin ships 011 after 010, at 0.105.0, with a script and no steps",
    MIGRATIONS[10]?.id === "011" && m011?.version === "0.105.0" && m011.changed.endsWith(".") && typeof m011.script === "function" && !m011.steps?.length);
  const page = (plan) => `<!doctype html>\n<header class="sds-masthead"><h1>Probe</h1></header>\n<section id="s3" data-block="sequence">\n  <div class="sds-section-head"><h2>How</h2></div>\n  <h3 id="h1">spn-x</h3>\n  <p>One line.</p>\n` +
    (plan ? `</section>\n\n<section id="arcs" data-block="sequence">\n  <div class="sds-section-head"><h2>Plan</h2></div>\n  <p>Order.</p>\n  <div class="sds-scroll"><table><tr><td>N001</td></tr></table></div>\n  <!-- spn:region {\"type\":\"GENERATED\",\"kind\":\"progress\",\"by\":\"the docs build\"} -->\n  <!-- /spn:region -->\n</section>\n`
      : `  <h3 id="h9">Cycles</h3>\n  <p>Order.</p>\n  <div class="sds-scroll"><table><tr><td>N001</td></tr></table></div>\n  <!-- spn:region {\"type\":\"GENERATED\",\"kind\":\"progress\",\"by\":\"the docs build\"} -->\n  <!-- /spn:region -->\n</section>\n`) +
    `<section id="s4"><div class="sds-section-head"><h2>Open</h2></div></section>\n`;
  const WS = ".spndevex/workstreams";
  const root = workspace("m011", {
    [`${WS}/open/031-probe/approach.html`]: page(false), [`${WS}/backlog/032-later/approach.html`]: page(false),
    [`${WS}/open/033-new/approach.html`]: page(true), [`${WS}/closed/020-done/approach.html`]: page(false),
  }, [], { migrated: false });
  const found = m011.check(root);
  ok("[MKT.SCRIPTS.401] red: 011 names the open and the backlog page that end How in Cycles, and not the new shape nor the closed page",
    found.length === 2 && found.every((line) => /^(open\/031-probe|backlog\/032-later)\/approach\.html/.test(line)), found.join(" | "));
  const wrote = m011.script(root);
  const read = (path) => readFileSync(join(root, WS, path), "utf8");
  ok("[MKT.SCRIPTS.401] its script moves the subsection, its order line, its table and its progress block into a Plan section right after How",
    wrote.length === 2 && read("open/031-probe/approach.html") === page(true).replace("<h2>Plan</h2>", "<h2>Plan</h2>"), wrote.join(" | ") + read("open/031-probe/approach.html"));
  ok("[MKT.SCRIPTS.401] a page already in the new shape and a closed page are left as they were", read("open/033-new/approach.html") === page(true) && read("closed/020-done/approach.html") === page(false));
  ok("[MKT.SCRIPTS.401] green: a second run writes nothing, and the check finds nothing", m011.script(root).length === 0 && m011.check(root).length === 0);
}

console.log("\n=== 012 — an arc's position is dropped from its state file, and a closed workstream stays");
{
  const m012 = MIGRATIONS.find((one) => one.id === "012");
  ok("[MKT.SCRIPTS.526] the plugin ships 012 after 011, at 0.112.0, with a script and no steps",
    MIGRATIONS[11]?.id === "012" && m012?.version === "0.112.0" && m012.changed.endsWith(".") && typeof m012.script === "function" && !m012.steps?.length);
  const WS = ".spndevex/workstreams";
  const state = (arc, extra) => `${JSON.stringify({ schemaVersion: 2, arc, subject: "probe", title: "t", goal: "g", status: "PROPOSED", wait: null, reason: null, rows: [], ...extra }, null, 2)}\n`;
  const root = workspace("m012", {
    [`${WS}/open/031-probe/arcs/N001/state.json`]: state("N001", { position: 2 }),
    [`${WS}/open/031-probe/arcs/N002/state.json`]: state("N002", {}),
    [`${WS}/closed/020-done/arcs/N001/state.json`]: state("N001", { position: 1 }),
  }, [], { migrated: false });
  const found = m012.check(root);
  ok("[MKT.SCRIPTS.526] red: 012 names the open arc that holds a position, and not the one without nor the closed one",
    found.length === 1 && found[0].startsWith("open/031-probe/arcs/N001"), found.join(" | "));
  const wrote = m012.script(root);
  const read = (path) => readFileSync(join(root, WS, path), "utf8");
  ok("[MKT.SCRIPTS.526] its script drops the field and keeps every other; the closed state file is left as it closed",
    wrote.length === 1 && read("open/031-probe/arcs/N001/state.json") === state("N001", {}) && read("closed/020-done/arcs/N001/state.json") === state("N001", { position: 1 }), wrote.join(" | "));
  ok("[MKT.SCRIPTS.526] green: a second run writes nothing, and the check finds nothing", m012.script(root).length === 0 && m012.check(root).length === 0);
}

console.log("\n=== the preview template's masthead carries Progress between Arc and Shown, as the writer writes it");
{
  const { previewProgress } = await import("../../../../src/scripts/lib/workstream.ts");
  const template = readFileSync(join(import.meta.dirname, "..", "..", "..", "..", "src", "refs", "devex", "workspace", "docs", "templates", "workstream", "arc-template.html"), "utf8");
  const written = previewProgress(7, 10).replace("sds-step-4", "sds-step-{{step}}").replace("--share:70%", "--share:{{pct}}%").replace("7 of 10", "{{done}} of {{total}}");
  ok("[MKT.SCRIPTS.397] the template's masthead line holds the writer's Progress markup, after Arc and before Shown", [written, written.replace("--share:{{pct}}%", "width:{{pct}}%")].some((line) => template.includes(`</a><span class="sds-separator">|</span>${line}<span class="sds-separator">|</span><span class="sds-label">Shown:</span>`)), written);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — migration` : `\n  all ${total} passed — migration`);
process.exit(failed ? 1 : 0);
