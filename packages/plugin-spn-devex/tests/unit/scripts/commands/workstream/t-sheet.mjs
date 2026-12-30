// `commands/workstream/sheet.ts` — the change sheet as the arc's data: written whole from a file, one entry
// edited or dropped, shown for a row, and checked against the rows and the cards. Run as the agent types
// the commands, in a throwaway workspace.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { CARD, cli, ownPlugins, dataWorkspace, writeRoleArcs } from "../../../../helpers/workstream-fixture.mjs";

// `go write` finds the passes through installed_plugins.json: this repository's own refs speak, never the installed copy.
const putBackConfig = ownPlugins();

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
import { arcFromWire, lineFromWire } from "../../../../../src/scripts/lib/workstream-wire.ts";
/** A record as the scripts read it: the contract's form read back to the shape the tests were written in. */
const json = (path) => { const one = JSON.parse(readFileSync(path, "utf8")); return path.endsWith("state.json") ? arcFromWire(one) : one; };
const lines = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "").split("\n").filter(Boolean).map((line) => lineFromWire(path.split("/").pop(), JSON.parse(line)));

const { root, ws } = await dataWorkspace("sheet");
const sheetFile = join(ws, "arcs", "N001", "sheet.json");
const log = join(ws, "arcs", "N001", "log.jsonl");
const stateFile = join(ws, "arcs", "N001", "state.json");

const entry = (id, over = {}) => ({
  id, op: "edit", file: `spn-x:packages/mod/src/app/services/Thing${id}.ts`, what: `change ${id}`, decidedBy: ["q1"], facts: ["f1"],
  then: [], rules: [], callers: [], tiers: { unit: [`T.${id}.01`] }, docs: [], book: [], trace: `why ${id}`, judged: false, ...over,
});
const sheetOf = (entries, over = {}) => ({
  schemaVersion: 1, releaseChain: ["merges with the pull request"], dependsOn: [],
  stack: { folder: "the spn-x checkout at the branch tip, never a worktree folder", dmo: "none", reset: "from empty, before the contract tier" },
  entries, ...over,
});
const put = (name, value) => { const path = join(root, name); writeFileSync(path, JSON.stringify(value, null, 2)); return path; };
const sheet = (...args) => cli(root, ["workstream", "sheet", ...args]);
// the arc's worktree of spn-x, where the workstream's changes are made: `.worktrees/<workstream>/<repo>`
const worktreeOf = (w) => {
  const dir = join(w.root, ".worktrees", "031-probe", "spn-x");
  mkdirSync(join(w.root, ".worktrees", "031-probe"), { recursive: true });
  execFileSync("git", ["-C", w.repo, "worktree", "add", "-q", "-b", "feat/031-probe", dir], { stdio: "ignore" });
  return dir;
};
const gitAt = (dir, ...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

// the arc has one fact, f1
console.log("=== help lists the five commands");
{
  const help = cli(root, ["help"]);
  for (const words of ["workstream sheet write", "workstream sheet edit", "workstream sheet drop", "workstream sheet show", "workstream sheet check"])
    ok(`help lists \`${words}\``, help.out.includes(words), words);
}

console.log("\n=== an arc with no sheet.json is judged as before");
{
  const shown = sheet("show", "N001");
  ok("show says so in one line and exits 0", shown.code === 0 && shown.out.trim().split("\n").length === 1 && shown.out.includes("no sheet"), shown.out);
  const checked = sheet("check", "N001");
  ok("check says so in one line and exits 0", checked.code === 0 && checked.out.trim().split("\n").length === 1 && checked.out.includes("no sheet"), checked.out);
  const edited = sheet("edit", "N001", "E1", "--what", "x");
  ok("edit is refused and names `sheet write`", edited.code !== 0 && edited.out.includes("sheet write"), edited.out);
}

console.log("\n=== write: a whole sheet in one call");
{
  const fact = cli(root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  ok("a fact f1 is pinned", fact.code === 0 && fact.out.includes("f1"), fact.out);
  const file = put("sheet-in.json", sheetOf([entry("E1"), entry("E2", { facts: ["f1"], tiers: { unit: ["T.2.01", "T.2.02"], contract: ["T.2.03"] }, callers: ["a.ts", "b.ts"], then: ["spnutils apps gen barrel mod"] })]));
  const wrote = sheet("write", "N001", "--file", file);
  ok("writes and says how many entries", wrote.code === 0 && wrote.out.includes("2 entries"), wrote.out);
  ok("sheet.json holds both entries, whole", existsSync(sheetFile) && json(sheetFile).entries.length === 2 && json(sheetFile).entries[1].tiers.contract[0] === "T.2.03");
  const last = lines(log).at(-1);
  ok("one log line", last.kind === "sheet" && last.note.includes("2 entries"), JSON.stringify(last));
}

console.log("\n=== write: a fault is refused with nothing written");
{
  const before = readFileSync(sheetFile, "utf8");
  const logged = lines(log).length;
  const refuse = (label, value, words) => {
    const run = sheet("write", "N001", "--file", put("bad.json", value));
    ok(label, run.code === 1 && run.out.startsWith("Refused: ") && run.out.includes("Nothing was written.") && words.every((word) => run.out.includes(word)), run.out);
  };
  refuse("an empty field is refused", sheetOf([entry("E1", { what: "" })]), ["E1", "what"]);
  refuse("an absent list is refused", sheetOf([(() => { const one = entry("E1"); delete one.callers; return one; })()]), ["E1", "callers"]);
  refuse("an unknown op is refused", sheetOf([entry("E1", { op: "mangle" })]), ["E1", "mangle"]);
  refuse("an entry with no fact is refused", sheetOf([entry("E1", { facts: [] })]), ["E1 names no fact"]);
  refuse("a fact the arc does not hold is refused", sheetOf([entry("E1", { facts: ["f9"] })]), ["E1", "f9"]);
  refuse("an entry with no tiers is refused", sheetOf([(() => { const one = entry("E1"); delete one.tiers; return one; })()]), ["E1 has no"]);
  refuse("an unknown tier is refused", sheetOf([entry("E1", { tiers: { smoke: ["X"] } })]), ["E1", "smoke"]);
  refuse("a repeated id is refused", sheetOf([entry("E1"), entry("E1")]), ["E1 is written twice"]);
  refuse("a null stack is refused", sheetOf([entry("E1")], { stack: null }), ["stack"]);
  refuse("two faults are joined with a dot between", sheetOf([entry("E1", { facts: [] }), entry("E2", { what: "" })]), [" · "]);
  const missing = sheet("write", "N001", "--file", join(root, "nope.json"));
  ok("a file that is not there is refused", missing.code !== 0, missing.out);
  ok("sheet.json is as it was, and no line was logged", readFileSync(sheetFile, "utf8") === before && lines(log).length === logged);
}

console.log("\n=== edit: one entry");
{
  const run = sheet("edit", "N001", "E1", "--what", "a new line", "--then", "spnutils a b,spnutils c d", "--tiers", "unit=T.1.01,T.1.02;contract=T.1.03", "--decided-by", "q1,s2", "--facts", "f1");
  const one = json(sheetFile).entries[0];
  ok("the entry changes and nothing else does", run.code === 0 && one.what === "a new line" && one.then.length === 2 && one.tiers.unit.length === 2 && one.tiers.contract[0] === "T.1.03" && one.decidedBy[1] === "s2" && json(sheetFile).entries[1].what === "change E2", run.out + JSON.stringify(one));
  ok("one log line", lines(log).at(-1).kind === "sheet" && lines(log).at(-1).note.includes("E1"));
  const none = sheet("edit", "N001", "E1", "--tiers", "none");
  ok("`--tiers none` empties the tiers", none.code === 0 && Object.keys(json(sheetFile).entries[0].tiers).length === 0, none.out);
  const bad = sheet("edit", "N001", "E1", "--op", "mangle");
  ok("an invalid edit is refused with nothing written", bad.code !== 0 && json(sheetFile).entries[0].op === "edit", bad.out);
  const fact = sheet("edit", "N001", "E1", "--facts", "f9");
  ok("a fact the arc lacks is refused", fact.code === 1 && fact.out.includes("f9") && fact.out.includes("Nothing was written"), fact.out);
  const gone = sheet("edit", "N001", "E9", "--what", "x");
  ok("a missing entry is refused, naming `sheet write`", gone.code !== 0 && gone.out.includes("E9") && gone.out.includes("sheet write"), gone.out);
  const same = sheet("edit", "N001", "E1");
  ok("an edit naming no field changes nothing", same.code !== 0, same.out);

  const credited = sheet("edit", "N001", "E2", "--credits", "WEB.LAYOUT.31,WEB.LAYOUT.32");
  const two = json(sheetFile).entries[1];
  ok("[RULE.DEVEX.WORKSPACE.529] [MKT.SCRIPTS.591] `--credits` writes the case ids the runner credits, and leaves the tiers as they were",
    credited.code === 0 && JSON.stringify(two.credits) === JSON.stringify(["WEB.LAYOUT.31", "WEB.LAYOUT.32"]) && JSON.stringify(two.tiers) === JSON.stringify({ unit: ["T.2.01", "T.2.02"], contract: ["T.2.03"] }), credited.out + JSON.stringify(two));
  ok("[MKT.SCRIPTS.591] `--credits` logs the edit as `credits`", lines(log).at(-1).note.includes("E2") && lines(log).at(-1).note.includes("credits"), JSON.stringify(lines(log).at(-1)));
  const before = readFileSync(stateFile, "utf8");
  const held = json(stateFile);
  held.rows[1].entries = ["E2"];
  held.rows[1].state = "landed";
  writeFileSync(stateFile, JSON.stringify(held, null, 2));
  const landed = sheet("edit", "N001", "E2", "--credits", "WEB.LAYOUT.33");
  ok("[MKT.SCRIPTS.591] an entry a landed row holds can still be credited", landed.code === 0 && JSON.stringify(json(sheetFile).entries[1].credits) === JSON.stringify(["WEB.LAYOUT.33"]), landed.out);
  writeFileSync(stateFile, before);
  const cleared = sheet("edit", "N001", "E2", "--credits", "none");
  ok("[MKT.SCRIPTS.591] `--credits none` removes the credits", cleared.code === 0 && json(sheetFile).entries[1].credits === undefined, cleared.out);
}

console.log("\n=== show");
{
  const rows = json(stateFile);
  rows.rows[1].entries = ["E2"];
  writeFileSync(stateFile, JSON.stringify(rows, null, 2));
  const all = sheet("show", "N001");
  ok("the head line names the arc, the count, the stack's folder and the reset", all.code === 0 && /^N001 · 2 entries · stack: the spn-x checkout at the branch tip · reset from empty/.test(all.out), all.out);
  ok("a line for each entry", /\nE1 edit /.test(all.out) && /\nE2 edit /.test(all.out), all.out);
  ok("E2's line carries its then, callers and tier counts", /E2 edit .*then gen barrel.*callers 2.*unit 2.*contract 1/.test(all.out), all.out);
  ok("it ends on the --json hint", all.out.trim().endsWith("--json for every field"), all.out);
  const row = sheet("show", "N001", "--row", "2");
  ok("`--row` prints only that row's entries", row.code === 0 && row.out.includes("row 2 · 1 entries") && row.out.includes("E2 edit") && !row.out.includes("E1 edit"), row.out);
  const asJson = sheet("show", "N001", "--row", "2", "--json");
  ok("`--json` prints the entries whole", asJson.code === 0 && JSON.parse(asJson.out).entries.length === 1 && JSON.parse(asJson.out).entries[0].id === "E2", asJson.out);
  const nope = sheet("show", "N001", "--row", "9");
  ok("a row the arc lacks is refused", nope.code !== 0, nope.out);
}

console.log("\n=== check");
{
  // E1 is named by no row; row 2 (CODE) names E2, which names a test; the arc has a CODE row.
  const first = sheet("check", "N001");
  ok("an entry no row names is found", first.out.includes("E1 is named by no row"), first.out);
  ok("a DOCS row that names no entry is found, in the preview's words", first.out.includes("row 1 names no entry"), first.out);
  ok("it ends on the count and exits 1", first.code === 1 && /\n2 findings · exit 1\n?$/.test(first.out), first.out);
  {
    const kinds = json(stateFile);
    const was = kinds.rows[0].work;
    const lone = (work) => { kinds.rows[0].work = work; writeFileSync(stateFile, JSON.stringify(kinds, null, 2)); return sheet("check", "N001").out; };
    ok("a CODE row that names no entry is found as that, not as a missing test", lone("CODE").includes("row 1 names no entry") && !lone("CODE").includes("row 1 is a CODE row"));
    ok("a GENERATED row that names no entry is found", lone("GENERATED").includes("row 1 names no entry"));
    ok("a RELEASE row names its files through no entry and is never this finding", !lone("RELEASE").includes("row 1 names no entry"));
    ok("a PROOF row is never this finding", !lone("PROOF").includes("row 1 names no entry"));
    kinds.rows[0].work = was; writeFileSync(stateFile, JSON.stringify(kinds, null, 2));
  }

  const rows = json(stateFile);
  rows.rows[0].entries = ["E1"]; rows.rows[1].entries = ["E2", "E7"];
  writeFileSync(stateFile, JSON.stringify(rows, null, 2));
  const second = sheet("check", "N001");
  ok("a row naming an entry the sheet does not hold is found", second.out.includes("row 2 names E7, which the sheet does not hold"), second.out);

  sheet("edit", "N001", "E2", "--tiers", "none");
  rows.rows[1].entries = ["E2"];
  writeFileSync(stateFile, JSON.stringify(rows, null, 2));
  const third = sheet("check", "N001");
  ok("a CODE row whose entries name no test is found", third.out.includes("row 2 is a CODE row and its entries name no test"), third.out);
  sheet("edit", "N001", "E2", "--tiers", "unit=T.2.01");

  for (const one of ["E1", "E2"]) sheet("edit", "N001", one, "--decided-by", "s2");
  const raised = cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "N001", "--file", put("card.json", CARD)]);
  const id = /[Qq]\d+/.exec(raised.out)?.[0];
  const answered = id ? cli(root, ["workstream", "decision", "answer", id, "--key", "A", "--words", "A it is"]) : raised;
  const fourth = sheet("check", "N001");
  ok("an answered card no entry cites is found", id && fourth.out.includes(`${id} is answered and no entry cites it`) || false, `${raised.out} ${answered.out} ${fourth.out}`);
  const stray = id ? cli(root, ["workstream", "decision", "cite", id, "--entries", "E1,E8"]) : raised;
  ok("[MKT.HOOKS.402] red: `question cite` names an entry the sheet does not hold, and records nothing", stray.code === 2 && stray.out.includes("E8") &&
    lines(join(ws, "questions.jsonl")).find((row) => row.id === id?.toLowerCase())?.answer?.entries === undefined, stray.out);
  const none = id ? cli(root, ["workstream", "decision", "cite", id, "--entries", "none"]) : raised;
  const after = sheet("check", "N001");
  ok("[MKT.HOOKS.402] `question cite --entries none` records that the answer changes no repository file", none.code === 0 && none.out.includes("changes no repository file") &&
    JSON.stringify(lines(join(ws, "questions.jsonl")).find((row) => row.id === id?.toLowerCase())?.answer?.entries) === "[]", none.out);
  ok("[MKT.HOOKS.402] the sheet check no longer finds a card recorded as changing no file", !after.out.includes(`${id} is answered and no entry cites it`), after.out);
  const open = cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "N001", "--file", put("card2.json", CARD)]);
  const openId = /[qQ]\d+/.exec(open.out)?.[0]?.toLowerCase();
  const early = openId ? cli(root, ["workstream", "decision", "cite", openId, "--entries", "none"]) : open;
  ok("[MKT.HOOKS.402] red: `question cite` refuses an open card", early.code === 2 && early.out.includes("is open"), early.out);
  if (openId) cli(root, ["workstream", "decision", "answer", openId, "--key", "A", "--words", "A, a local fix", "--entries", "none"]);

  const sheetData = json(sheetFile);
  sheetData.stack = null;
  writeFileSync(sheetFile, JSON.stringify(sheetData, null, 2));
  const fifth = sheet("check", "N001");
  ok("a null stack while the arc has a CODE row is found", fifth.out.includes("stack is null"), fifth.out);
}

console.log("\n=== check: a whole sheet exits 0");
{
  const rows = json(stateFile);
  rows.rows[0].entries = ["E1"]; rows.rows[1].entries = ["E2"];
  writeFileSync(stateFile, JSON.stringify(rows, null, 2));
  const data = json(sheetFile);
  data.stack = sheetOf([]).stack;
  const id = /q\d+/.exec(readFileSync(join(ws, "questions.jsonl"), "utf8"))?.[0] ?? "q1";
  data.entries[0].decidedBy = [id];
  writeFileSync(sheetFile, JSON.stringify(data, null, 2));
  const run = sheet("check", "N001");
  ok("no finding, exit 0", run.code === 0 && !run.out.includes("finding"), run.out);
}

console.log("\n=== check: the budgets a sheet can move, before and projected after");
{
  const budgets = sheet("check", "N001");
  ok("[MKT.HOOKS.324] check prints the session start's size against its ceiling, as measured now", /session start +[\d,]+ of 9,600 characters now/.test(budgets.out), budgets.out);
  ok("[MKT.HOOKS.324] and the tool-call hook's added time, as measured now", /tool-call hook +[\d.]+ of 100 ms added now/.test(budgets.out), budgets.out);
  ok("[MKT.HOOKS.324] with no figure on the sheet the projection says it is unchanged", (budgets.out.match(/unchanged/g) ?? []).length === 2, budgets.out);
  const data = json(sheetFile);
  data.budgets = { sessionStart: 7000, toolHook: 90 };
  writeFileSync(sheetFile, JSON.stringify(data, null, 2));
  const projected = sheet("check", "N001");
  ok("[MKT.HOOKS.324] a figure on the sheet is the projected after", /7,000 projected/.test(projected.out) && /90 ms projected/.test(projected.out) && projected.code === 0, projected.out);
  data.budgets = { sessionStart: 12000 };
  writeFileSync(sheetFile, JSON.stringify(data, null, 2));
  const over = sheet("check", "N001");
  ok("[MKT.HOOKS.324] a projection past the ceiling is a finding and exits 1", over.code === 1 && over.out.includes("12,000") && /past the 9,600 ceiling/.test(over.out), over.out);
  // THE TOOL HOOK'S CEILING (RULE.DEVEX.AGENT.244), and the budget set by its own command rather than a whole-sheet write.
  delete data.budgets;
  writeFileSync(sheetFile, JSON.stringify(data, null, 2));
  const R = "[MKT.SCRIPTS.800] [RULE.DEVEX.AGENT.244]";
  const set = sheet("edit", "N001", "--budget", "toolHook=140");
  ok(`${R} --budget sets one figure of the sheet's budgets, and nothing else`, set.code === 0 && json(sheetFile).budgets?.toolHook === 140 && json(sheetFile).entries.length === data.entries.length, set.out);
  const hookOver = sheet("check", "N001");
  ok(`${R} a projected tool-call hook past 100 ms is a finding and exits 1`, hookOver.code === 1 && /projected at 140 ms, past the 100 ms ceiling/.test(hookOver.out), hookOver.out);
  ok(`${R} a budget with an entry, an unknown name, and a figure that is no number are refused`,
    sheet("edit", "N001", "E1", "--budget", "toolHook=50").code !== 0 && sheet("edit", "N001", "--budget", "speed=5").out.includes("the budgets are sessionStart and toolHook")
      && sheet("edit", "N001", "--budget", "toolHook=fast").out.includes("as no figure"), "");
  const cleared = json(sheetFile);
  delete cleared.budgets;
  writeFileSync(sheetFile, JSON.stringify(cleared, null, 2));
}

console.log("\n=== drop");
{
  const noNote = sheet("drop", "N001", "E1");
  ok("drop needs a note", noNote.code !== 0 && json(sheetFile).entries.length === 2, noNote.out);
  const run = sheet("drop", "N001", "E1", "--words", "no longer needed");
  ok("the entry is taken out", run.code === 0 && json(sheetFile).entries.length === 1 && json(sheetFile).entries[0].id === "E2", run.out);
  ok("the note goes to its log line", lines(log).at(-1).note.includes("no longer needed") && lines(log).at(-1).kind === "sheet");
  const again = sheet("drop", "N001", "E1", "--words", "x");
  ok("a missing entry is refused", again.code !== 0, again.out);
}

console.log("\n=== a decided arc's sheet is rewritten only on the developer's words");
{
  const file = put("again.json", sheetOf([entry("E1"), entry("E2")]));
  const before = readFileSync(sheetFile, "utf8");
  const logged = lines(log).length;
  const faulty = sheet("write", "N001", "--file", put("faulty.json", sheetOf([entry("E1", { what: "" }), entry("E2", { facts: ["f9"] })], { stack: null })));
  ok("[MKT.HOOKS.324] a sheet with several faults, rewritten on a decided arc without --because, is refused once and names every one",
    faulty.code === 1 && ["E1", "what", "f9", "stack", "--because"].every((word) => faulty.out.includes(word)) && faulty.out.trim().split("\n").length === 1, faulty.out);
  const bare = sheet("write", "N001", "--file", file);
  ok("[MKT.SCRIPTS.236] a rewrite of a decided arc's sheet without --because is refused, nothing written",
    bare.code === 1 && bare.out.includes("--because") && bare.out.includes("Nothing was written") && readFileSync(sheetFile, "utf8") === before && lines(log).length === logged, bare.out);
  const said = sheet("write", "N001", "--file", file, "--because", "the developer: add E1 back");
  ok("[MKT.SCRIPTS.237] with --because it is written and the words are logged", said.code === 0 && json(sheetFile).entries.length === 2 && lines(log).at(-1).note.includes("add E1 back"), said.out);
  const rowId = json(join(root, ".spndevex", "workstreams", "open", "031-probe", "arcs", "N001", "state.json")).rows.find((one) => one.state !== "landed")?.id;
  const uncited = sheet("write", "N001", "--file", put("uncited.json", sheetOf([entry("E1"), entry("E2"), entry("E7")])), "--because", `row ${rowId}`);
  ok("[MKT.SCRIPTS.415] a --because naming a row the arc has finishes it only if every new entry cites that row, and is refused naming the entry",
    uncited.code === 1 && uncited.out.includes("E7") && uncited.out.includes(`row ${rowId}`), uncited.out);
  const cited = sheet("write", "N001", "--file", put("cited.json", sheetOf([entry("E1"), entry("E2"), entry("E7", { decidedBy: [`row ${rowId}`] })])), "--because", `row ${rowId}`);
  ok("[MKT.SCRIPTS.415] and with every new entry citing the row it is written with no card, the log saying which row it finishes",
    cited.code === 0 && json(sheetFile).entries.some((one) => one.id === "E7") && lines(log).at(-1).note.includes(`finishes row ${rowId}`), cited.out);
  const opened = cli(root, ["workstream", "arc", "edit", "031-probe/N002", "--title", "empty sheet", "--subject", "empty-sheet", "--goal", "an empty sheet is written once"]);
  const flip = cli(root, ["workstream", "arc", "edit", "031-probe/N002", "--status", "DECIDED", "--note", "go"]);
  const empty = sheet("write", "N002", "--file", put("empty.json", sheetOf([])));
  ok("[MKT.SCRIPTS.237] an empty sheet on a decided arc is written once, with no --because", opened.code === 0 && flip.code === 0 && empty.code === 0, `${opened.out}${flip.out}${empty.out}`);
}

console.log("\n=== an arc title is a short topic name");
{
  const open = (title) => cli(root, ["workstream", "arc", "edit", "031-probe/N003", "--title", title, "--subject", "short-title", "--goal", "a short title"]);
  const long = open("one two three four five six");
  ok("[MKT.SCRIPTS.230] a title past five words is refused", long.code !== 0 && long.out.includes("five words") && !existsSync(join(ws, "arcs", "N003", "state.json")), long.out);
  const comma = open("a title, with a comma");
  ok("[MKT.SCRIPTS.230] a title with a comma is refused", comma.code !== 0 && comma.out.includes("comma") && !existsSync(join(ws, "arcs", "N003", "state.json")), comma.out);
  const fine = open("a five word title now");
  ok("[MKT.SCRIPTS.230] a title of five words opens", fine.code === 0 && existsSync(join(ws, "arcs", "N003", "state.json")), fine.out);
  const retitle = cli(root, ["workstream", "arc", "edit", "031-probe/N003", "--title", "one two three four five six"]);
  ok("[MKT.SCRIPTS.230] a long title on an existing arc is refused", retitle.code !== 0 && json(join(ws, "arcs", "N003", "state.json")).title === "a five word title now", retitle.out);
}

console.log("\n=== the go is refused while the sheet has a finding");
{
  const stateOf = (arc) => join(ws, "arcs", arc, "state.json");
  cli(root, ["workstream", "arc", "edit", "031-probe/N004", "--title", "go with finding", "--subject", "go-finding", "--goal", "the go waits for the sheet"]);
  cli(root, ["workstream", "fact", "write", "N004", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const written = sheet("write", "N004", "--file", put("n7.json", sheetOf([entry("E1")])));
  const derivedRows = json(stateOf("N004"));
  writeFileSync(stateOf("N004"), JSON.stringify({ ...derivedRows, rows: [] }, null, 2));
  const go = cli(root, ["workstream", "arc", "edit", "031-probe/N004", "--status", "DECIDED", "--note", "go"]);
  ok("[MKT.SCRIPTS.235] the go is refused with the findings and nothing written", written.code === 0 && go.code !== 0 && go.out.includes("E1") && json(stateOf("N004")).status === "PROPOSED", `${written.out}${go.out}`);
  const rows = json(stateOf("N004"));
  rows.rows = [{ id: "1", parent: "N004", title: "build it", kind: "change", repo: "spn-x", work: "CODE", entries: ["E1"], state: "waiting" }];
  writeFileSync(stateOf("N004"), JSON.stringify(rows, null, 2));
  const clean = cli(root, ["workstream", "arc", "edit", "031-probe/N004", "--status", "DECIDED", "--note", "go"]);
  ok("[MKT.SCRIPTS.235] a sheet with no finding lets the go through", clean.code === 0 && json(stateOf("N004")).status === "DECIDED", clean.out);
  ok("[MKT.SCRIPTS.315] the go ends by naming go write as the next step", /Next: .*go write/.test(clean.out), clean.out);
}

console.log("\n=== a row proved in a later arc owes no test of its own to the sheet or the go");
{
  const p = await dataWorkspace("sheet-proved-by");
  const arcPath = join(p.ws, "arcs", "N001", "state.json");
  const row = (id, work, over = {}) => ({ id, parent: "N001", title: `row ${id}`, kind: "change", repo: "spn-x", work, blockedBy: [], touches: [], state: "waiting", ...over });
  const setRows = (rows) => writeFileSync(arcPath, JSON.stringify({ ...json(arcPath), status: "PROPOSED", rows }, null, 2));
  mkdirSync(join(p.ws, "arcs", "N002"), { recursive: true });
  writeFileSync(join(p.ws, "arcs", "N002", "state.json"), JSON.stringify({ ...json(arcPath), arc: "N002", title: "the proof arc", rows: [] }, null, 2));
  writeFileSync(join(p.ws, "arcs", "N001", "sheet.json"), JSON.stringify(sheetOf([entry("1", { file: "spn-x:docs/a.md", tiers: {} }), entry("2", { tiers: {} })].map((one, at) => ({ ...one, id: `E${at + 1}` }))), null, 2));
  const check = () => cli(p.root, ["workstream", "sheet", "check", "N001"]).out;
  setRows([row("1", "DOCS", { entries: ["E1"] }), row("2", "CODE", { entries: ["E2"], provedBy: "N002" }), row("3", "PROOF", { provedBy: "N002" })]);
  const exempt = check();
  ok("[MKT.SCRIPTS.541] a CODE row that names a later arc as its proof is not found for naming no test", !exempt.includes("row 2 is a CODE row") && !exempt.includes("provedBy"), exempt);
  setRows([row("1", "DOCS", { entries: ["E1"], provedBy: "N002" }), row("2", "CODE", { entries: ["E2"], provedBy: "N009" }), row("3", "PROOF", { provedBy: "N001" })]);
  const wrong = check();
  ok("[MKT.SCRIPTS.541] red: a provedBy on a DOCS row, naming no arc of the workstream, or naming its own arc is found",
    wrong.includes("row 1 is a DOCS row, and only a CODE or a PROOF row") && wrong.includes("N009, which is no arc") && wrong.includes("row 3's `provedBy` names its own arc"), wrong);
  const refused = cli(p.root, ["workstream", "arc", "edit", "031-probe/N001", "--status", "DECIDED", "--note", "go"]);
  ok("[MKT.SCRIPTS.541] red: and the go is refused on it", refused.code !== 0 && refused.out.includes("N009") && json(arcPath).status === "PROPOSED", refused.out);
  setRows([row("1", "DOCS", { entries: ["E1"] }), row("2", "CODE", { entries: ["E2"], provedBy: "N002" }), row("3", "PROOF", { provedBy: "N002" })]);
  const go = cli(p.root, ["workstream", "arc", "edit", "031-probe/N001", "--status", "DECIDED", "--note", "go"]);
  ok("[MKT.SCRIPTS.541] the go goes through for code whose tests run in the later arc", go.code === 0 && json(arcPath).status === "DECIDED", go.out);
}

console.log("\n=== carried suggestions, precedent, steps from the sheet");
{
  const stateOf = (arc) => join(ws, "arcs", arc, "state.json");
  const sugg = join(ws, "suggestions.jsonl");
  writeFileSync(sugg, `${JSON.stringify({ id: "s1", title: "first", state: "raised", preview: null, words: null })}\n${JSON.stringify({ id: "s2", title: "second", state: "raised", preview: null, words: null })}\n`);
  const registers = join(root, "spn-x", "docs", "registers");
  cli(root, ["help"]);
  mkdirSync(registers, { recursive: true });
  writeFileSync(join(registers, "decisions.md"), "### D7 — turnstile ledger rotation happens nightly\n");
  const opened = cli(root, ["workstream", "arc", "edit", "031-probe/N005", "--title", "turnstile ledger", "--subject", "ledger", "--goal", "rotation of the turnstile ledger", "--carries", "s1,s2"]);
  ok("[MKT.SCRIPTS.316] opening an arc prints the decisions that speak to its title and goal", opened.code === 0 && opened.out.includes("D7"), opened.out);
  // E28: the five earlier decisions an arc opens with are ranked by the title's words, not left in register order.
  writeFileSync(join(registers, "decisions.md"), `### D7 — turnstile ledger rotation happens nightly\n${Array.from({ length: 8 }, (_, at) => `### D${11 + at} — nightly rotation of ledgers number ${at}\n`).join("")}### D30 — quartz clock sync is monitored\n`);
  const ranked = cli(root, ["workstream", "arc", "edit", "031-probe/N006", "--title", "quartz clock sync", "--subject", "quartz", "--goal", "nightly rotation of ledgers"]);
  const listed = ranked.out.split("\n").filter((line) => /^  D\d+ · /.test(line));
  ok("[MKT.HOOKS.326] the earlier decisions are capped at five, and the count of the rest is said", ranked.code === 0 && listed.length === 5 && /and \d+ more/.test(ranked.out), ranked.out);
  ok("[MKT.HOOKS.326] the one that shares the title's words leads, though the register puts it last", listed[0]?.startsWith("  D30 · "), ranked.out);
  const states = () => Object.fromEntries(lines(sugg).map((one) => [one.id, one.state]));
  ok("[MKT.SCRIPTS.317] a carried suggestion reads shaped", json(stateOf("N005")).carries?.join() === "s1,s2" && states().s1 === "shaped" && states().s2 === "shaped", JSON.stringify(states()));
  cli(root, ["workstream", "arc", "edit", "031-probe/N005", "--status", "DECIDED", "--note", "go"]);
  ok("[MKT.SCRIPTS.317] it reads decided at the arc's go", states().s1 === "decided" && states().s2 === "decided", JSON.stringify(states()));
  cli(root, ["workstream", "arc", "edit", "031-probe/N005", "--status", "DROPPED", "--reason", "no longer", "--note", "drop it"]);
  ok("[MKT.SCRIPTS.317] it reads dropped when the arc is dropped", states().s1 === "dropped", JSON.stringify(states()));

  // steps from the sheet
  cli(root, ["workstream", "arc", "edit", "031-probe/N007", "--title", "derived steps", "--subject", "derived-steps", "--goal", "steps come from entries"]);
  cli(root, ["workstream", "fact", "write", "N007", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const data = sheetOf([entry("E1"), entry("E2", { file: "spn-x:docs/guide.md" })], { releaseChain: ["spn-x releases"] });
  const derived = sheet("write", "N007", "--file", put("n9.json", data));
  const rows = json(stateOf("N007")).rows;
  const code = rows.find((one) => one.work === "CODE" && one.repo === "spn-x");
  const docs = rows.find((one) => one.work === "DOCS" && one.repo === "spn-x");
  ok("[MKT.SCRIPTS.311] the sheet write derives a step for each repository and kind of change", derived.code === 0 && code?.entries?.join() === "E1" && docs?.entries?.join() === "E2", derived.out + JSON.stringify(rows));
  ok("[MKT.SCRIPTS.311] it derives the release and proof steps from the release order", rows.some((one) => one.work === "RELEASE") && rows.some((one) => one.work === "PROOF"), JSON.stringify(rows));
  const again = sheet("write", "N007", "--file", put("n9.json", data));
  ok("[MKT.SCRIPTS.311] writing the same sheet again adds no step", again.code === 0 && json(stateOf("N007")).rows.length === rows.length, again.out);
  const added = cli(root, ["workstream", "row", "add", "031-probe/N007", "by hand", "--repo", "spn-x", "--work", "CODE"]);
  ok("[MKT.SCRIPTS.311] a step added by hand to an arc that keeps a sheet is refused", added.code !== 0 && added.out.includes("sheet") && json(stateOf("N007")).rows.length === rows.length, added.out);

  // a follow-up written after every step landed
  const held = json(stateOf("N007"));
  for (const row of held.rows) row.state = "landed";
  writeFileSync(stateOf("N007"), JSON.stringify(held, null, 2));
  const follow = sheet("write", "N007", "--file", put("n9.json", sheetOf([...data.entries, entry("E3")], { releaseChain: ["spn-x releases"] })));
  const after = json(stateOf("N007")).rows;
  const of = (work) => after.filter((one) => one.work === work);
  ok("[MKT.SCRIPTS.324] a landed step keeps the entries it landed", follow.code === 0 && of("CODE")[0]?.entries?.join() === "E1" && of("CODE")[0]?.state === "landed", follow.out + JSON.stringify(after));
  ok("[MKT.SCRIPTS.324] an entry written after its step landed gets a step of its own", of("CODE").length === 2 && of("CODE")[1]?.entries?.join() === "E3" && of("CODE")[1]?.state !== "landed", JSON.stringify(after));
  ok("[MKT.SCRIPTS.324] the follow-up gets its own release and proof steps", of("RELEASE").filter((one) => one.state !== "landed").length === 1 && of("PROOF").filter((one) => one.state !== "landed").length === 1, JSON.stringify(after));
  ok("[MKT.SCRIPTS.324] the docs repository with nothing new gets no step", of("DOCS").length === 1, JSON.stringify(after));
  const twice = sheet("write", "N007", "--file", put("n9.json", sheetOf([...data.entries, entry("E3")], { releaseChain: ["spn-x releases"] })));
  ok("[MKT.SCRIPTS.324] writing the follow-up again adds no step", twice.code === 0 && json(stateOf("N007")).rows.length === after.length, twice.out);
}

console.log("\n=== needsRelease: the release a repository's first part waits on (E66, MKT.HOOKS.322)");
{
  const sheetPath = join(ws, "arcs", "N007", "sheet.json");
  const need = { repo: "spn-support-ts", release: "0.9.0", command: "spnutils apps gen barrel" };
  const withNeed = sheetOf([entry("E1")], { releaseChain: ["spn-x releases"], needsRelease: [need] });
  const wrote = sheet("write", "N007", "--file", put("n9-need.json", withNeed));
  ok("[MKT.HOOKS.322] E66 write keeps a whole needsRelease row", wrote.code === 0 && JSON.stringify(json(sheetPath).needsRelease) === JSON.stringify([need]), wrote.out);
  const shown = sheet("show", "N007");
  ok("[MKT.HOOKS.322] E66 show prints the row: repo, release and command", shown.code === 0 && /needs release/.test(shown.out) && shown.out.includes("spn-support-ts") && shown.out.includes("0.9.0") && shown.out.includes("spnutils apps gen barrel"), shown.out);
  const before = readFileSync(sheetPath, "utf8");
  const bad = sheet("write", "N007", "--file", put("n9-bad.json", sheetOf([entry("E1", { what: "" })], { releaseChain: ["spn-x releases"], needsRelease: [{ repo: "spn-support-ts", release: "0.9.0" }, "spn-x"] })));
  ok("[MKT.HOOKS.322] E66 a malformed row is refused in the one refusal, with the other faults, and nothing is written",
    bad.code === 1 && bad.out.startsWith("Refused: ") && bad.out.includes("Nothing was written.") && bad.out.includes("E1") && /needsRelease/.test(bad.out) && bad.out.includes("command") && bad.out.split("needsRelease").length > 2 && bad.out.includes(" · ")
      && readFileSync(sheetPath, "utf8") === before, bad.out);
  const notList = sheet("write", "N007", "--file", put("n9-bad2.json", sheetOf([entry("E1")], { releaseChain: ["spn-x releases"], needsRelease: "spn-support-ts" })));
  ok("[MKT.HOOKS.322] E66 a needsRelease that is no list is refused", notList.code === 1 && /needsRelease/.test(notList.out), notList.out);
  const held = json(sheetPath);
  writeFileSync(sheetPath, JSON.stringify({ ...held, needsRelease: [{ repo: "spn-support-ts", release: "", command: "x" }] }, null, 2));
  const checked = sheet("check", "N007");
  ok("[MKT.HOOKS.322] E66 check finds a malformed row already on the sheet", checked.code === 1 && /needsRelease/.test(checked.out) && checked.out.includes("release"), checked.out);
  writeFileSync(sheetPath, JSON.stringify(held, null, 2));
}

console.log("\n=== a changed book file: its generated copies are named (MKT.SCRIPTS.419)");
{
  const book = "docs/04-capabilities/01-devex/foo.md";
  const inRepo = "packages/plugin-spn-devex/src/refs", base = `spn-claude-marketplace/${inRepo}`;
  mkdirSync(join(root, "spn-foundation", "docs/04-capabilities/01-devex"), { recursive: true });
  writeFileSync(join(root, "spn-foundation", book), "# Foo\n\n**A rule** (rule RULE.DEVEX.WORKSPACE.999 · MUST · check:x).\n");
  mkdirSync(join(root, base), { recursive: true });
  writeFileSync(join(root, base, "foo.md"), `<!-- spn:plugin\n{"type":"REFERENCE","restates":{ "docs": [ { "path": "spn-foundation/${book}", "seen": "00000000" } ] }}\n-->\n# Foo\n`);
  writeFileSync(join(root, base, "rules.json"), "{}\n");
  const bookEntry = entry("E1", { file: `spn-foundation:${book}` });
  const without = sheet("write", "N001", "--file", put("book-a.json", sheetOf([bookEntry])), "--because", "the developer: a book change");
  ok("[MKT.SCRIPTS.419] a sheet that changes a book file without its generated copies is refused, naming the restating ref and the rules index",
    without.code === 1 && without.out.includes(`${inRepo}/foo.md`) && without.out.includes("refs/rules.json") && without.out.includes("Nothing was written"), without.out);
  const withCopies = sheet("write", "N001", "--file", put("book-b.json", sheetOf([bookEntry, entry("E2", { file: `spn-claude-marketplace:${inRepo}/foo.md`, book: [`spn-foundation:${book}`] }), entry("E3", { file: `spn-claude-marketplace:${inRepo}/rules.json`, book: [`spn-foundation:${book}`] })])), "--because", "the developer: a book change");
  ok("[MKT.SCRIPTS.419] with an entry for each copy it is written", withCopies.code === 0, withCopies.out);
  const template = "docs/04-capabilities/01-devex/05-workspace/04-docs/templates/workstream/x-template.md";
  const tpl = sheet("write", "N001", "--file", put("book-c.json", sheetOf([entry("E1", { file: `spn-foundation:${template}` }), entry("E2", { file: `spn-claude-marketplace:${inRepo}/rules.json`, book: [`spn-foundation:${template}`] })])), "--because", "the developer: a template");
  ok("[MKT.SCRIPTS.419] a template names the plugin's copy, its templates README and its index",
    tpl.code === 1 && ["docs/templates/workstream/x-template.md", "docs/templates/README.md", "docs/templates/index.md"].every((one) => tpl.out.includes(one)), tpl.out);
  writeFileSync(sheetFile, JSON.stringify(sheetOf([bookEntry, entry("E2", { file: `spn-claude-marketplace:${inRepo}/foo.md`, book: [`spn-foundation:${book}`] })]), null, 2));
  const check = sheet("check", "N001");
  ok("[MKT.SCRIPTS.419] sheet check names the copy still missing from a sheet already written", check.out.includes("generated copy") && check.out.includes("refs/rules.json") && !check.out.includes("refs/foo.md"), check.out);
}

console.log("\n=== show --part: only the entries one part of the go carries (MKT.SCRIPTS.446)");
{
  const rows = [
    { id: "1", parent: "N001", title: "write the book", kind: "change", repo: "spn-x", work: "DOCS", blockedBy: [], touches: [], state: "waiting", entries: ["E1"] },
    { id: "2", parent: "N001", title: "build it", kind: "change", repo: "spn-x", work: "CODE", blockedBy: ["1"], touches: [], state: "waiting", entries: ["E2", "E3"] },
  ];
  const part = await dataWorkspace("sheet-part", { rows, placed: true });
  const run = (...args) => cli(part.root, ["workstream", "sheet", ...args]);
  cli(part.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  writeFileSync(join(part.ws, "arcs", "N001", "sheet.json"), JSON.stringify(sheetOf([entry("E1", { file: "spn-x:docs/a.md" }), entry("E2", { file: "spn-x:src/b.ts" }), entry("E3", { file: "spn-x:src/c.ts" })], { releaseChain: ["spn-x"] }), null, 2));
  const wrote = cli(part.root, ["workstream", "go", "write", "N001"]);
  const plan = JSON.parse(readFileSync(join(part.ws, "arcs", "N001", "go.json"), "utf8"));
  const code = plan.parts.find((one) => one.work === "CODE");
  ok("[MKT.SCRIPTS.446] the go carries E2 and E3 in one code part", wrote.code === 0 && JSON.stringify(code?.entries) === '["N001/E2","N001/E3"]', wrote.out + JSON.stringify(plan.parts.map((one) => [one.id, one.entries])));
  const shown = run("show", "N001", "--part", code.id);
  ok("[MKT.SCRIPTS.446] `--part` prints that part's two entries and no other", shown.code === 0 && shown.out.includes(`part ${code.id} · 2 entries`) && shown.out.includes("E2 edit") && shown.out.includes("E3 edit") && !shown.out.includes("E1 edit"), shown.out);
  const asJson = run("show", "N001", "--part", code.id, "--json");
  ok("[MKT.SCRIPTS.446] `--json` prints the same two entries", asJson.code === 0 && JSON.stringify(JSON.parse(asJson.out).entries.map((one) => one.id)) === '["E2","E3"]', asJson.out);
  const none = run("show", "N001", "--part", "code-nowhere-9");
  ok("[MKT.SCRIPTS.446] a part no plan holds is refused, named", none.code !== 0 && none.out.includes("code-nowhere-9"), none.out);
}

console.log("\n=== a published surface an entry breaks: the consumers are named (MKT.SCRIPTS.448)");
{
  const pkg = "@saasplane/toolchain-ts";
  const world = await dataWorkspace("sheet-consumers");
  const run = (...args) => cli(world.root, ["workstream", "sheet", ...args]);
  const at = (path, body) => { mkdirSync(join(world.root, path, ".."), { recursive: true }); writeFileSync(join(world.root, path), body); };
  at("spn-pkg/packages/toolchain-ts/package.json", JSON.stringify({ name: pkg, version: "5.52.0", exports: { "./config": "./src/config.ts", "./boot": "./src/boot.ts" } }));
  for (const file of ["config", "boot", "util", "internal"]) at(`spn-pkg/packages/toolchain-ts/src/${file}.ts`, `export const ${file} = 1;\n`);
  at("spn-platform/package.json", JSON.stringify({ name: "platform", devDependencies: { [pkg]: "5.52.0" } }));
  at("spn-platform/apps/web/package.json", JSON.stringify({ name: "web", dependencies: { [pkg]: "5.52.0" } }));
  at("spn-other/package.json", JSON.stringify({ name: "other", dependencies: { left: "1.0.0" } }));
  cli(world.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const sheetPath = join(world.ws, "arcs", "N001", "sheet.json");
  const findings = (entries) => { writeFileSync(sheetPath, JSON.stringify(sheetOf(entries), null, 2)); return run("check", "N001").out; };
  const src = (name) => `spn-pkg:packages/toolchain-ts/src/${name}.ts`;
  const named = (out) => out.includes(pkg) && out.includes("spn-platform") && out.includes("5.52.0") && out.includes("2 files") && !out.includes("spn-other");
  const table = [
    ["a drop of an exported file", entry("E1", { op: "drop", file: src("config") }), true],
    ["a rename of an exported file", entry("E1", { op: "rename", file: src("boot") }), true],
    ["an entry that says an export is removed", entry("E1", { file: src("util"), what: "removes the export `./legacy` of the package" }), true],
    ["an entry that says boot refuses without a key", entry("E1", { file: src("util"), what: "boot refuses without the SPN_KEY key" }), true],
    ["a drop of a file nothing exports", entry("E1", { op: "drop", file: src("internal") }), false],
    ["an edit of an exported file", entry("E1", { file: src("config") }), false],
  ];
  for (const [label, one, breaks] of table) {
    const out = findings([one]);
    ok(`[MKT.SCRIPTS.448] ${label} ${breaks ? "is named against the repository pinning the package, with its pin and file count, and not against one that does not" : "breaks no consumer"}`,
      breaks ? named(out) && out.includes("moves that pin") : !out.includes("spn-platform"), out);
  }
  const moved = findings([entry("E1", { op: "drop", file: src("config") }), entry("E2", { file: "spn-platform:package.json" })]);
  ok("[MKT.SCRIPTS.448] an entry that moves the pin clears the finding", !moved.includes("spn-platform pins"), moved);
  cli(world.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", `spn-platform keeps ${pkg} at 5.52.0, so the pin stays`, "--used-by", "1"]);
  const stays = findings([entry("E1", { op: "drop", file: src("config"), facts: ["f1", "f2"] })]);
  ok("[MKT.SCRIPTS.448] a fact the entry cites that the pin stays clears it too", !stays.includes("spn-platform pins"), stays);
}

console.log("\n=== patch: an entry's change kept as a diff (MKT.SCRIPTS.449)");
{
  const kept = await dataWorkspace("sheet-patch");
  const run = (...args) => cli(kept.root, ["workstream", "sheet", ...args]);
  cli(kept.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const pinned = JSON.parse(readFileSync(join(kept.ws, "arcs", "N001", "facts.jsonl"), "utf8").split("\n")[0]).commit;
  const sheetPath = join(kept.ws, "arcs", "N001", "sheet.json");
  writeFileSync(sheetPath, JSON.stringify(sheetOf([entry("E1", { file: "spn-x:a.ts" })]), null, 2));
  const nothing = run("patch", "N001", "E1");
  ok("[MKT.SCRIPTS.449] a file with no change is refused, nothing written", nothing.code === 1 && nothing.out.includes("Nothing was written") && !existsSync(join(kept.ws, "arcs", "N001", "patches", "E1.diff")), nothing.out);
  const gone = run("patch", "N001", "E9");
  ok("[MKT.SCRIPTS.449] an entry the sheet does not hold is refused", gone.code !== 0 && gone.out.includes("E9"), gone.out);
  const nowhere = run("patch", "N001", "E1");
  ok("[MKT.SCRIPTS.536] an arc with no worktree is refused, and the main checkout is never read", nowhere.code === 1 && nowhere.out.includes("worktree") && nowhere.out.includes("Nothing was written"), nowhere.out);
  const tree = worktreeOf(kept);
  writeFileSync(join(kept.repo, "a.ts"), "export const a = 9;\n");
  const fromMain = run("patch", "N001", "E1");
  ok("[MKT.SCRIPTS.536] a change in the main checkout alone is no patch", fromMain.code === 1 && !existsSync(join(kept.ws, "arcs", "N001", "patches", "E1.diff")), fromMain.out);
  gitAt(kept.repo, "checkout", "-q", "--", "a.ts");
  writeFileSync(join(tree, "a.ts"), "export const a = 2;\n");
  const statusBefore = gitAt(tree, "status", "--porcelain");
  const done = run("patch", "N001", "E1");
  const diffFile = join(kept.ws, "arcs", "N001", "patches", "E1.diff");
  ok("[MKT.SCRIPTS.449] patch writes patches/E1.diff, the diff against the pinned commit", done.code === 0 && existsSync(diffFile) && readFileSync(diffFile, "utf8").includes("+export const a = 2;"), done.out);
  ok("[MKT.SCRIPTS.449] the entry names its patch and its base", JSON.stringify(json(sheetPath).entries[0].patch) === JSON.stringify({ file: "patches/E1.diff", base: pinned }), JSON.stringify(json(sheetPath).entries[0]));
  ok("[MKT.SCRIPTS.786] the uncommitted edit stays in the file, and git status is as it was", readFileSync(join(tree, "a.ts"), "utf8") === "export const a = 2;\n" && gitAt(tree, "status", "--porcelain") === statusBefore && done.out.includes("left as it is"), done.out + gitAt(tree, "status", "--porcelain"));
  ok("[MKT.SCRIPTS.449] one log line says so", lines(join(kept.ws, "arcs", "N001", "log.jsonl")).at(-1).note.includes("E1 patched"));
}

console.log("\n=== a patch field off its shape is a sheet fault (MKT.SCRIPTS.449)");
{
  const own = await dataWorkspace("sheet-patch-shape");
  const there = (...args) => cli(own.root, ["workstream", "sheet", ...args]);
  const keep = (name, value) => { const path = join(own.root, name); writeFileSync(path, JSON.stringify(value, null, 2)); return path; };
  cli(own.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const refusedWrite = there("write", "N001", "--file", keep("bad.json", sheetOf([entry("E1", { patch: { file: "E1.diff", base: "not a commit" } })])));
  ok("[MKT.SCRIPTS.449] a patch whose file is not under patches/ or whose base is not a commit is refused, naming the patch", refusedWrite.code !== 0 && refusedWrite.out.includes("patch"), refusedWrite.out);
  const wroteGood = there("write", "N001", "--file", keep("good.json", sheetOf([entry("E1", { patch: { file: "patches/E1.diff", base: "abcdef1" } })])));
  ok("[MKT.SCRIPTS.449] a patch under patches/ against a commit is kept", wroteGood.code === 0 && json(join(own.ws, "arcs", "N001", "sheet.json")).entries[0].patch.file === "patches/E1.diff", wroteGood.out);
}

console.log("\n=== the three forms of an arc address: N<nnn>, ideate and follow-ups (Q33)");
{
  const forms = await dataWorkspace("sheet-forms");
  writeRoleArcs(forms.ws);
  const there = (...args) => cli(forms.root, ["workstream", "sheet", ...args]);
  const name = forms.ws.split("/").pop();
  for (const arc of ["N001", "ideate", "follow-ups"]) {
    const shown = there("show", `${name}/${arc}`);
    ok(`show reads \`${name}/${arc}\` as an arc: no sheet there, one line, exit 0`, shown.code === 0 && shown.out.includes("no sheet"), shown.out);
  }
  const unknown = there("show", `${name}/build`);
  ok("an address that is none of the three is refused", unknown.code !== 0, unknown.out);
}

console.log("\n=== trace and judged (MKT.SCRIPTS.493, .494)");
{
  const bare = (id) => { const one = entry(id); delete one.trace; delete one.judged; return one; };
  const before = existsSync(sheetFile) ? readFileSync(sheetFile, "utf8") : "";
  const noTrace = sheet("write", "N001", "--file", put("t-a.json", sheetOf([bare("E7")])), "--because", "the developer: a rewrite");
  ok("[MKT.SCRIPTS.493] write refuses a new entry with no trace and no judged, naming both", noTrace.code === 1 && noTrace.out.includes("E7") && noTrace.out.includes("trace") && noTrace.out.includes("judged") && noTrace.out.includes("Nothing was written"), noTrace.out);
  ok("[MKT.SCRIPTS.493] nothing was written", (existsSync(sheetFile) ? readFileSync(sheetFile, "utf8") : "") === before);
  const kept = sheet("write", "N001", "--file", put("t-b.json", sheetOf([entry("E1", { trace: "because q1", judged: true, patch: { file: "patches/E1.diff", base: "abcdef1" } }), entry("E2", { judged: false })])), "--because", "the developer: a rewrite");
  ok("[MKT.SCRIPTS.493] an entry with a trace and a judged is written", kept.code === 0 && json(sheetFile).entries[0].judged === true && json(sheetFile).entries[0].trace === "because q1", kept.out);
  const raw = sheetOf([entry("E1", { judged: true, patch: { file: "patches/E1.diff", base: "abcdef1" } }), entry("E2", { judged: true, trace: "" })]);
  writeFileSync(sheetFile, JSON.stringify(raw, null, 2));
  const flagged = sheet("check", "N001");
  ok("[MKT.SCRIPTS.494] check names a judged entry with no patch", flagged.out.includes("E2 is judged and has no patch"), flagged.out);
  ok("[MKT.SCRIPTS.494] check names a judged entry with no trace", flagged.out.includes("E2 is judged and has no trace"), flagged.out);
  ok("[MKT.SCRIPTS.494] check does not name a judged entry that has a patch and a trace", !flagged.out.includes("E1 is judged"), flagged.out);
  const traced = sheet("edit", "N001", "E2", "--trace", "the thinking");
  ok("[MKT.SCRIPTS.494] edit --trace records the trace", traced.code === 0 && json(sheetFile).entries[1].trace === "the thinking", traced.out);
  const mech = sheet("edit", "N001", "E2", "--mechanical");
  ok("[MKT.SCRIPTS.494] edit --mechanical records judged false, and the entry is no longer flagged", mech.code === 0 && json(sheetFile).entries[1].judged === false && !sheet("check", "N001").out.includes("E2 is judged"), mech.out);
  const judgedBack = sheet("edit", "N001", "E2", "--judged");
  ok("[MKT.SCRIPTS.494] edit --judged records judged true", judgedBack.code === 0 && json(sheetFile).entries[1].judged === true, judgedBack.out);
  const both = sheet("edit", "N001", "E2", "--judged", "--mechanical");
  ok("[MKT.SCRIPTS.494] --judged with --mechanical is refused", both.code !== 0, both.out);
}

console.log("\n=== sheet reach (MKT.SCRIPTS.495)");
{
  const three = sheetOf([
    entry("E1", { decidedBy: ["q1"], facts: ["f1"] }),
    entry("E2", { decidedBy: ["q1"], facts: ["f1"] }),
    entry("E3", { decidedBy: ["q9"], facts: ["f9"] }),
  ]);
  writeFileSync(sheetFile, JSON.stringify(three, null, 2));
  const from1 = sheet("reach", "N001", "E1");
  ok("[MKT.SCRIPTS.495] reach on a three-entry sheet counts the entries, files and sections reached", from1.code === 0 && from1.out.includes("E1 reaches 2 of 3 entries · 2 files · 1 section"), from1.out);
  ok("[MKT.SCRIPTS.495] it names the reached entry and not the unrelated one", from1.out.includes("  E2  ") && !from1.out.includes("  E3  "), from1.out);
  ok("[MKT.SCRIPTS.495] it names the sections and the one diff a re-patch rewrites", from1.out.includes("sections: q1") && from1.out.includes("patches/E1.diff"), from1.out);
  const from3 = sheet("reach", "N001", "E3");
  ok("[MKT.SCRIPTS.495] an entry that shares nothing reaches only itself", from3.out.includes("E3 reaches 1 of 3 entries"), from3.out);
  const none = sheet("reach", "N001", "E9");
  ok("[MKT.SCRIPTS.495] an entry the sheet lacks is refused", none.code !== 0 && none.out.includes("E9"), none.out);
}

console.log("\n=== show --part with no plan lists the parts (MKT.SCRIPTS.504, .505, .506 follows)");
{
  const none = sheet("show", "N001", "--part", "no-such-part");
  ok("[MKT.SCRIPTS.504] a part no go plan holds is refused, saying no plan covers the arc and naming `go show`", none.code !== 0 && none.out.includes("no-such-part") && none.out.includes("no plan covers it") && none.out.includes("go show"), none.out);
  const two = sheet("show", "N001", "N002");
  ok("[MKT.SCRIPTS.505] a second arc is refused, naming the one read", two.code !== 0 && two.out.includes("N002"), two.out);
}

console.log("\n=== generated copies as missingCopies reads them today (MKT.SCRIPTS.506)");
{
  const book = "docs/04-capabilities/01-devex/bar.md";
  const inRepo = "packages/plugin-spn-devex/src/refs", base = `spn-claude-marketplace/${inRepo}`;
  mkdirSync(join(root, "spn-foundation", "docs/04-capabilities/01-devex"), { recursive: true });
  mkdirSync(join(root, base), { recursive: true });
  writeFileSync(join(root, "spn-foundation", book), "# Bar\n\nplain prose, no rule.\n");
  writeFileSync(join(root, base, "bar.md"), `RESTATES spn-foundation ${book}\n# Bar\n`);
  writeFileSync(join(root, base, "other.md"), "# Other\nnever cites the book file\n");
  const bookEntry = entry("E1", { file: `spn-foundation:${book}` });
  const without = sheet("write", "N001", "--file", put("c-a.json", sheetOf([bookEntry])), "--because", "the developer: a book change");
  ok("[MKT.SCRIPTS.506] a copy whose RESTATES header cites the book path is named", without.code === 1 && without.out.includes(`${inRepo}/bar.md`), without.out);
  ok("[MKT.SCRIPTS.506] a ref that does not cite the book file is not named", !without.out.includes("other.md"), without.out);
  const covered = sheet("write", "N001", "--file", put("c-b.json", sheetOf([bookEntry, entry("E2", { file: `spn-claude-marketplace:${inRepo}/bar.md`, book: [`spn-foundation:${book}`] })])), "--because", "the developer: a book change");
  ok("[MKT.SCRIPTS.506] with an entry for the named copy it is written", covered.code === 0, covered.out);
  const unlisted = sheet("write", "N001", "--file", put("c-c.json", sheetOf([bookEntry, entry("E2", { file: `spn-claude-marketplace:${inRepo}/bar.md`, book: [] })])), "--because", "the developer: a book change");
  ok("[MKT.SCRIPTS.506] a named copy whose entry's book line lacks the book file is refused", unlisted.code === 1 && unlisted.out.includes("book` line does not name"), unlisted.out);
  const before = readFileSync(stateFile, "utf8");
  const held = json(stateFile);
  held.rows.push({ id: "99", parent: "N001", title: "the copy", kind: "change", repo: "spn-claude-marketplace", work: "GENERATED", blockedBy: [], touches: [], state: "landed", entries: ["E2"] });
  writeFileSync(stateFile, JSON.stringify(held, null, 2));
  const landedCopy = sheet("write", "N001", "--file", put("c-e.json", sheetOf([bookEntry, entry("E2", { file: `spn-claude-marketplace:${inRepo}/bar.md`, book: [] })])), "--because", "the developer: a book change");
  writeFileSync(stateFile, before);
  ok("[MKT.SCRIPTS.506] a landed row's copy entry is not asked for the book line: what landed stands", landedCopy.code === 0 && !landedCopy.out.includes("book` line does not name"), landedCopy.out);
  const stamp = createHash("sha256").update("# Bar\n\nplain prose, no rule.", "utf8").digest("hex").slice(0, 8);
  writeFileSync(join(root, base, "bar.md"), `<!-- spn:plugin\n{"type":"REFERENCE","restates":{ "docs": [ { "path": "spn-foundation/${book}", "seen": "${stamp}" } ] }}\n-->\n# Bar\n`);
  const current = sheet("write", "N001", "--file", put("c-d.json", sheetOf([bookEntry])), "--because", "the developer: a book change");
  ok("[MKT.SCRIPTS.506] a copy whose stamp reads current is not asked for", current.code === 0 && !current.out.includes("bar.md"), current.out);
}

console.log("\n=== a created file and a rename are kept (MKT.SCRIPTS.536, .537)");
{
  const w = await dataWorkspace("sheet-created");
  const run = (...args) => cli(w.root, ["workstream", "sheet", ...args]);
  writeFileSync(join(w.repo, "d.ts"), "export const one = 1;\nexport const two = 2;\nexport const three = 3;\nexport const four = 4;\n");
  w.git(["add", "-A"]);
  w.git(["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "d"]);
  const tree = worktreeOf(w);
  cli(w.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const sheetPath = join(w.ws, "arcs", "N001", "sheet.json");
  writeFileSync(sheetPath, JSON.stringify(sheetOf([entry("E1", { op: "create", file: "spn-x:b.ts" }), entry("E2", { op: "rename", file: "spn-x:e.ts" })]), null, 2));
  writeFileSync(join(tree, "b.ts"), "export const b = 1;\n");
  const createdBefore = gitAt(tree, "status", "--porcelain");
  const made = run("patch", "N001", "E1");
  const diffOne = join(w.ws, "arcs", "N001", "patches", "E1.diff");
  ok("[MKT.SCRIPTS.536] a created file is patched, and the diff holds the whole new file", made.code === 0 && existsSync(diffOne) && readFileSync(diffOne, "utf8").includes("new file mode") && readFileSync(diffOne, "utf8").includes("+export const b = 1;"), made.out);
  ok("[MKT.SCRIPTS.536] the created file stays, and git status (its index too) is as it was", readFileSync(join(tree, "b.ts"), "utf8") === "export const b = 1;\n" && gitAt(tree, "status", "--porcelain") === createdBefore, gitAt(tree, "status", "--porcelain"));
  gitAt(tree, "mv", "d.ts", "e.ts");
  writeFileSync(join(tree, "e.ts"), "export const one = 1;\nexport const two = 2;\nexport const three = 3;\nexport const four = 4;\nexport const more = 5;\n");
  const movedBefore = gitAt(tree, "status", "--porcelain");
  const moved = run("patch", "N001", "E2");
  const diffTwo = join(w.ws, "arcs", "N001", "patches", "E2.diff");
  const text = existsSync(diffTwo) ? readFileSync(diffTwo, "utf8") : "";
  ok("[MKT.SCRIPTS.537] a rename that changes a shape is patched as one rename over both paths", moved.code === 0 && text.includes("rename from d.ts") && text.includes("rename to e.ts") && text.includes("+export const more = 5;"), moved.out + text);
  ok("[MKT.SCRIPTS.537] the rename stays as it was made: the new path holds its bytes and git status is as it was", !existsSync(join(tree, "d.ts")) && readFileSync(join(tree, "e.ts"), "utf8").includes("more = 5") && gitAt(tree, "status", "--porcelain") === movedBefore, gitAt(tree, "status", "--porcelain"));
}

console.log("\n=== a committed change is refused and named, and no worktree file moves (MKT.SCRIPTS.786)");
{
  const w = await dataWorkspace("sheet-committed");
  const run = (...args) => cli(w.root, ["workstream", "sheet", ...args]);
  const tree = worktreeOf(w);
  cli(w.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const sheetPath = join(w.ws, "arcs", "N001", "sheet.json");
  writeFileSync(sheetPath, JSON.stringify(sheetOf([entry("E1", { op: "create", file: "spn-x:c.ts" }), entry("E2", { file: "spn-x:a.ts" })]), null, 2));
  const commit = (message) => gitAt(tree, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", message);
  writeFileSync(join(tree, "c.ts"), "export const c = 1;\n");
  gitAt(tree, "add", "c.ts");
  commit("c");
  const made = gitAt(tree, "rev-parse", "--short", "HEAD").trim();
  writeFileSync(join(tree, "a.ts"), "export const a = 3;\n");
  gitAt(tree, "add", "a.ts");
  commit("a");
  const edited = gitAt(tree, "rev-parse", "--short", "HEAD").trim();
  // another helper's uncommitted edit sits in the same worktree
  writeFileSync(join(tree, "other.ts"), "export const other = 1;\n");
  const status = gitAt(tree, "status", "--porcelain");
  const created = run("patch", "N001", "E1");
  ok("[MKT.SCRIPTS.786] a committed created file is refused, and the refusal names its commit and the --landed line", created.code === 1 && created.out.includes(made) && created.out.includes(`sheet edit N001 E1 --landed ${made}`) && created.out.includes("Nothing was written"), created.out);
  ok("[MKT.SCRIPTS.786] the committed created file keeps its bytes and git status is as it was", readFileSync(join(tree, "c.ts"), "utf8") === "export const c = 1;\n" && gitAt(tree, "status", "--porcelain") === status, gitAt(tree, "status", "--porcelain"));
  const modified = run("patch", "N001", "E2");
  ok("[MKT.SCRIPTS.786] a committed modified file is refused, naming its commit and the --landed line", modified.code === 1 && modified.out.includes(`--landed ${edited}`), modified.out);
  ok("[MKT.SCRIPTS.786] the committed modified file keeps its bytes, the other helper's edit stays, and git status is as it was", readFileSync(join(tree, "a.ts"), "utf8") === "export const a = 3;\n" && readFileSync(join(tree, "other.ts"), "utf8") === "export const other = 1;\n" && gitAt(tree, "status", "--porcelain") === status, gitAt(tree, "status", "--porcelain"));
  ok("[MKT.SCRIPTS.786] neither refusal writes a patch", !existsSync(join(w.ws, "arcs", "N001", "patches", "E1.diff")) && !existsSync(join(w.ws, "arcs", "N001", "patches", "E2.diff")) && !json(sheetPath).entries.some((one) => one.patch));
  const landed = run("edit", "N001", "E2", "--landed", edited);
  ok("[MKT.SCRIPTS.786] the line the refusal names records the commit", landed.code === 0 && json(sheetPath).entries[1].landed?.commits?.length === 1, landed.out);
}

console.log("\n=== stack: the kept patches ahead of an entry, in the sheet's order (MKT.SCRIPTS.534)");
{
  const w = await dataWorkspace("sheet-stack");
  const run = (...args) => cli(w.root, ["workstream", "sheet", ...args]);
  const tree = worktreeOf(w);
  cli(w.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const sheetPath = join(w.ws, "arcs", "N001", "sheet.json");
  writeFileSync(sheetPath, JSON.stringify(sheetOf([entry("E1", { file: "spn-x:a.ts" }), entry("E2", { op: "create", file: "spn-x:b.ts" }), entry("E3", { file: "spn-x:a.ts" })]), null, 2));
  writeFileSync(join(tree, "a.ts"), "export const a = 2;\n");
  const keptE1 = run("patch", "N001", "E1");
  ok("[MKT.SCRIPTS.534] the first entry's patch is kept", keptE1.code === 0 && json(sheetPath).entries[0].patch?.file === "patches/E1.diff", keptE1.out);
  writeFileSync(join(tree, "b.ts"), "export const b = 1;\n");
  const keptE2 = run("patch", "N001", "E2");
  ok("[MKT.SCRIPTS.534] the created file's patch is kept, and the first entry's still is", keptE2.code === 0 && existsSync(join(w.ws, "arcs", "N001", "patches", "E2.diff")) && json(sheetPath).entries.filter((one) => one.patch).length === 2, `${keptE2.out}\n${JSON.stringify(json(sheetPath).entries.map((one) => [one.id, one.patch ?? null]))}`);
  // sheet patch leaves its files as they are, so the worktree is put back by hand here, as a fresh worktree would stand.
  gitAt(tree, "checkout", "-q", "--", "a.ts");
  unlinkSync(join(tree, "b.ts"));
  const none = run("stack", "N001", "E1");
  ok("[MKT.SCRIPTS.534] the first entry has nothing ahead of it", none.code === 0 && none.out.includes("0 patches") && readFileSync(join(tree, "a.ts"), "utf8") === "export const a = 1;\n", none.out);
  const stacked = run("stack", "N001", "E3");
  ok("[MKT.SCRIPTS.534] the patches ahead of E3 are applied in the worktree, the created file included", stacked.code === 0 && stacked.out.includes("2 patches") && readFileSync(join(tree, "a.ts"), "utf8") === "export const a = 2;\n" && readFileSync(join(tree, "b.ts"), "utf8") === "export const b = 1;\n", stacked.out);
  const again = run("stack", "N001", "E3");
  ok("[MKT.SCRIPTS.534] a second stack applies nothing twice", again.code === 0 && again.out.includes("0 patches") && readFileSync(join(tree, "a.ts"), "utf8") === "export const a = 2;\n", again.out);
  const unknown = run("stack", "N001", "E9");
  ok("[MKT.SCRIPTS.534] an entry the sheet does not hold is refused", unknown.code !== 0 && unknown.out.includes("E9"), unknown.out);
  const bare = await dataWorkspace("sheet-stack-bare");
  writeFileSync(join(bare.ws, "arcs", "N001", "sheet.json"), JSON.stringify(sheetOf([entry("E1", { file: "spn-x:a.ts", patch: { file: "patches/E1.diff", base: "abcdef1" } }), entry("E2", { file: "spn-x:a.ts" })]), null, 2));
  const refused = cli(bare.root, ["workstream", "sheet", "stack", "N001", "E2"]);
  ok("[MKT.SCRIPTS.534] an arc with no worktree is refused", refused.code === 1 && refused.out.includes("worktree"), refused.out);
}

console.log("\n=== kinds: a change or a step (MKT.SCRIPTS.531, .533)");
{
  const w = await dataWorkspace("sheet-kinds");
  cli(w.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const sheetPath = join(w.ws, "arcs", "N001", "sheet.json");
  const check = (entries) => { writeFileSync(sheetPath, JSON.stringify(sheetOf(entries), null, 2)); return cli(w.root, ["workstream", "sheet", "check", "N001"]); };
  const server = "spn-x:packages/mod/src/app/services/Thing.ts";
  const patched = { patch: { file: "patches/E1.diff", base: "abcdef1" } };
  const old = check([entry("E1", { file: server }), entry("E2", { file: "spn-x:docs/a.md" })]);
  ok("[MKT.SCRIPTS.531] a sheet with no kind reads as before: no patch is no finding", !old.out.includes("has no patch") && !old.out.includes("warning"), old.out);
  const change = check([entry("E1", { file: server, kind: "change" })]);
  ok("[MKT.SCRIPTS.531] a hand-written change with no patch is a finding that names the command", change.out.includes("E1 is a change and has no patch: `sheet patch N001 E1` keeps it") && !change.out.includes("warning ·"), change.out);
  const docs = check([entry("E1", { file: "spn-x:docs/a.md", kind: "change" })]);
  ok("[MKT.SCRIPTS.531] a book or docs change is held to the same", docs.out.includes("E1 is a change and has no patch") && !docs.out.includes("warning ·"), docs.out);
  const kept = check([entry("E1", { file: server, kind: "change", ...patched })]);
  ok("[MKT.SCRIPTS.531] a change with a patch is no finding", !kept.out.includes("E1 is a change"), kept.out);
  for (const file of ["spn-x:packages/mod-web/src/Page.tsx", "spn-x:packages/mod/tests/unit/t-thing.mjs", "spn-x:apps/web/src/a.ts"]) {
    const warned = check([entry("E1", { file, kind: "change" })]);
    ok(`[MKT.SCRIPTS.562] ${file.split(":")[1]} with no patch is refused as a finding, never a warning`, warned.out.split("\n").some((line) => line.startsWith("E1 is a change and has no patch")) && !warned.out.includes("warning ·"), warned.out);
  }
  const bareStep = check([entry("E1", { file: server, kind: "step" })]);
  ok("[MKT.SCRIPTS.531] a step with no command and no proof is a finding", bareStep.out.includes("E1 is a step and has no command or no proof"), bareStep.out);
  const noProof = check([entry("E1", { file: server, kind: "step", command: "spnutils apps gen client" })]);
  ok("[MKT.SCRIPTS.531] a step with a command and no proof is a finding", noProof.out.includes("E1 is a step and has no command or no proof"), noProof.out);
  const wholeStep = check([entry("E1", { file: server, kind: "step", command: "spnutils apps gen client", proof: "the client file now matches" })]);
  ok("[MKT.SCRIPTS.531] a step with a command and a proof is whole", !wholeStep.out.includes("E1 is a step"), wholeStep.out);
  const generated = "spn-x:packages/mod/src/generated/client.ts";
  const asChange = check([entry("E1", { file: generated, kind: "change" })]);
  ok("[MKT.SCRIPTS.533] a generated file as a change is a finding that says to run its generator as a step", asChange.out.includes("E1 is a generated file") && asChange.out.includes("step"), asChange.out);
  const asStep = check([entry("E1", { file: generated, kind: "step", command: "spnutils apps gen client", proof: "the client file now matches" })]);
  ok("[MKT.SCRIPTS.533] a generated file as a step needs no patch", !asStep.out.includes("E1 is a"), asStep.out);
  const judgedOnly = check([entry("E1", { file: server, kind: "change", judged: true })]);
  ok("[MKT.SCRIPTS.562] a judged change with no patch is a finding, named once", judgedOnly.out.split("\n").filter((line) => line.startsWith("E1 is ") && line.includes("no patch")).length === 1, judgedOnly.out);
  const edited = cli(w.root, ["workstream", "sheet", "edit", "N001", "E1", "--kind", "step", "--command", "spnutils apps gen client", "--proof", "the client matches"]);
  const back = JSON.parse(readFileSync(sheetPath, "utf8")).entries[0];
  ok("[MKT.SCRIPTS.531] edit records the kind, the command and the proof", edited.code === 0 && back.kind === "step" && back.command === "spnutils apps gen client" && back.proof === "the client matches", edited.out);
  const badKind = cli(w.root, ["workstream", "sheet", "edit", "N001", "E1", "--kind", "idea"]);
  ok("[MKT.SCRIPTS.531] a kind other than change or step is refused", badKind.code !== 0 && badKind.out.includes("idea"), badKind.out);
}

console.log("\n=== a shown block that differs from its patch (MKT.SCRIPTS.535)");
{
  const w = await dataWorkspace("sheet-block");
  const sheetPath = join(w.ws, "arcs", "N001", "sheet.json");
  const dir = join(w.ws, "arcs", "N001", "patches");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "E1.diff"), "-const a = 1;\n+const a = 2 < 3;\n");
  writeFileSync(sheetPath, JSON.stringify(sheetOf([entry("E1", { file: "spn-x:a.ts", judged: true, patch: { file: "patches/E1.diff", base: "abcdef1" } })]), null, 2));
  const previewPath = join(w.ws, "notes", "N001", "preview.html");
  const page = (body) => `<html><body>${body}</body></html>`;
  const check = () => cli(w.root, ["workstream", "sheet", "check", "N001"]);
  writeFileSync(previewPath, page('<pre data-entry="E1">-const a = 1;\n+const a = 2 &lt; 3;</pre>'));
  ok("[MKT.SCRIPTS.535] a block that is its patch is no finding", !check().out.includes("differs"), check().out);
  writeFileSync(previewPath, page('<pre data-entry="E1"><code>-const a = 1;\n+const a = 2 &lt; 3;\n</code></pre>'));
  ok("[MKT.SCRIPTS.535] the outline's own block, inside code, is its patch too", !check().out.includes("differs"), check().out);
  writeFileSync(previewPath, page('<pre data-entry="E1">-const a = 1;\n+const a = 3;</pre>'));
  const differs = check();
  ok("[MKT.SCRIPTS.535] a block typed off its patch is a finding that names both", differs.code === 1 && differs.out.includes("the preview's block for E1 differs from patches/E1.diff"), differs.out);
  writeFileSync(previewPath, page("<pre>no entry named here</pre>"));
  ok("[MKT.SCRIPTS.535] a block that names no entry is never compared", !check().out.includes("differs"), check().out);
  writeFileSync(previewPath, page('<pre data-entry="E1">-const a = 1;\n+const a = 2 &lt; 3;</pre><pre data-entry="E9">y</pre>'));
  ok("[MKT.SCRIPTS.535] a block for an entry with no patch is not compared", !check().out.includes("block for E9"), check().out);
}

console.log("\n=== an entry that names nothing: a blank or placeholder is a finding (MKT.SCRIPTS.570, .574)");
{
  const w = await dataWorkspace("sheet-unnamed", { rows: [{ id: "1", parent: "N001", title: "build it", kind: "change", repo: "spn-x", work: "CODE", blockedBy: [], touches: [], state: "waiting", entries: ["E1"] }] });
  cli(w.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const sheetPath = join(w.ws, "arcs", "N001", "sheet.json");
  const factsPath = join(w.ws, "arcs", "N001", "facts.jsonl");
  const wholeSheet = (over = {}) => ({ ...sheetOf([entry("E1", { file: "spn-x:src/b.ts", ...over })]), releaseChain: ["spn-x"], stack: { folder: "the spn-x checkout", dmo: "none", reset: "from empty" } });
  const check = (over) => { writeFileSync(sheetPath, JSON.stringify(wholeSheet(over), null, 2)); return cli(w.root, ["workstream", "sheet", "check", "N001"]); };
  const goWrite = () => cli(w.root, ["workstream", "go", "write", "N001"]);
  const goFile = join(w.ws, "arcs", "N001", "go.json");

  const blank = check({ rules: [""] });
  ok("[MKT.SCRIPTS.570] an entry whose `rules` holds \"\" is named by id and exits 1", blank.code === 1 && blank.out.includes("E1 names a rules item that is blank"), blank.out);
  const filled = check({ rules: ["RULE.DEVEX.WORKSPACE.508"] });
  ok("[MKT.SCRIPTS.570] the same sheet with the rule filled prints `sheet whole` and exits 0", filled.code === 0 && filled.out.includes("N001 sheet whole"), filled.out);

  const tbd = check({ rules: ["TBD"] });
  ok("[MKT.SCRIPTS.574] a rule id `TBD` is refused by name", tbd.code === 1 && tbd.out.includes('E1 names a rules item that is a placeholder ("TBD")'), tbd.out);
  const unfilled = check({ what: "fill <...> in the table" });
  ok("[MKT.SCRIPTS.574] a `what` leaving a field, column or name unfilled (`<...>`) is refused by name", unfilled.code === 1 && unfilled.out.includes('E1\'s what leaves a field, column or name unfilled ("<...>")'), unfilled.out);
  const named = check({ what: "add the <column> to the table" });
  ok("[MKT.SCRIPTS.574] a `what` that names a `<column>` of its own is no finding: a placeholder token is only `<...>` or `...`", !named.out.includes("leaves a field, column or name unfilled"), named.out);

  const facts = readFileSync(factsPath, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
  writeFileSync(factsPath, `${facts.map((fact) => JSON.stringify({ ...fact, source: "..." })).join("\n")}\n`);
  const bare = check({});
  ok("[MKT.SCRIPTS.574] a fact whose `source` is `...` is refused by name, with the entry that cites it", bare.code === 1 && bare.out.includes("E1 cites f1, whose read is blank or a placeholder"), bare.out);
  const refused = (over) => { writeFileSync(sheetPath, JSON.stringify(wholeSheet(over), null, 2)); return goWrite(); };
  const refusedRule = refused({ rules: ["TBD"] });
  ok("[MKT.SCRIPTS.574] `go write` over the scope refuses on the placeholder rule, naming it, and writes nothing", refusedRule.code === 1 && refusedRule.out.includes('E1 names a rules item that is a placeholder ("TBD")') && !existsSync(goFile), refusedRule.out);
  const refusedWhat = refused({ what: "fill <...> in the table" });
  ok("[MKT.SCRIPTS.574] and on the unfilled `what`", refusedWhat.code === 1 && refusedWhat.out.includes("leaves a field, column or name unfilled") && !existsSync(goFile), refusedWhat.out);
  const refusedFact = refused({});
  ok("[MKT.SCRIPTS.574] and on the fact with the placeholder source", refusedFact.code === 1 && refusedFact.out.includes("E1 cites f1, whose read is blank or a placeholder") && !existsSync(goFile), refusedFact.out);
  writeFileSync(factsPath, `${facts.map((fact) => JSON.stringify(fact)).join("\n")}\n`);
  const mended = refused({});
  ok("[MKT.SCRIPTS.574] each filled, the go write no longer names a placeholder", !/placeholder|unfilled|blank/.test(mended.out), mended.out);
}

console.log("\n=== landed: a change its commits already carry (MKT.SCRIPTS.662)");
{
  const w = await dataWorkspace("sheet-landed");
  const run = (...args) => cli(w.root, ["workstream", "sheet", ...args]);
  cli(w.root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  const sheetPath = join(w.ws, "arcs", "N001", "sheet.json");
  const server = "spn-x:packages/mod/src/app/services/Thing.ts";
  writeFileSync(sheetPath, JSON.stringify(sheetOf([entry("E1", { file: server, kind: "change", judged: true, trace: "because q1" })]), null, 2));
  const tree = worktreeOf(w);
  writeFileSync(join(tree, "a.ts"), "export const a = 2;\n");
  gitAt(tree, "commit", "-qam", "the change");
  const sha = gitAt(tree, "rev-parse", "HEAD").trim();
  writeFileSync(join(w.repo, "a.ts"), "export const a = 3;\n");
  gitAt(w.repo, "commit", "-qam", "a change on another branch");
  const elsewhere = gitAt(w.repo, "rev-parse", "HEAD").trim();
  const before = run("check", "N001");
  ok("[MKT.SCRIPTS.662] a change with neither a patch nor commits is a finding", before.out.includes("E1 is a change and has no patch"), before.out);
  const off = run("edit", "N001", "E1", "--landed", elsewhere.slice(0, 9));
  ok("[MKT.SCRIPTS.662] `--landed` refuses a commit that is not on the worktree's branch, writing nothing", off.code === 1 && off.out.includes("not on spn-x's branch") && json(sheetPath).entries[0].landed === undefined, off.out);
  const none = run("edit", "N001", "E1", "--landed", "abcdef1234");
  ok("[MKT.SCRIPTS.662] `--landed` refuses a commit the repository does not hold", none.code === 1 && none.out.includes("no commit in spn-x"), none.out);
  const marked = run("edit", "N001", "E1", "--landed", sha.slice(0, 9));
  ok("[MKT.SCRIPTS.662] `--landed <sha>` records the full commit on the entry and logs it", marked.code === 0 && JSON.stringify(json(sheetPath).entries[0].landed) === JSON.stringify({ commits: [sha] }) && lines(join(w.ws, "arcs", "N001", "log.jsonl")).at(-1).note.includes("landed"), marked.out);
  const after = run("check", "N001");
  ok("[MKT.SCRIPTS.662] sheet check accepts a landed change and a landed judged change in place of a patch", !after.out.includes("has no patch"), after.out);
  const kept = json(sheetPath);
  kept.entries[0].landed = { commits: [elsewhere] };
  writeFileSync(sheetPath, JSON.stringify(kept, null, 2));
  const moved = run("check", "N001");
  ok("[MKT.SCRIPTS.662] sheet check names a landed entry whose commit is not on the branch", moved.code === 1 && moved.out.includes("E1 is landed and names"), moved.out);
  kept.entries[0].landed = { commits: [] };
  writeFileSync(sheetPath, JSON.stringify(kept, null, 2));
  const shape = run("check", "N001");
  ok("[MKT.SCRIPTS.662] a landed field with no commits is a sheet fault", run("edit", "N001", "E1", "--what", "w2").out.includes("`landed` is not { commits"), shape.out);
  kept.entries[0].landed = { commits: [sha] };
  writeFileSync(sheetPath, JSON.stringify(kept, null, 2));
  const cleared = run("edit", "N001", "E1", "--landed", "none");
  ok("[MKT.SCRIPTS.662] `--landed none` takes the field away", cleared.code === 0 && json(sheetPath).entries[0].landed === undefined, cleared.out);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — sheet` : `\n  all ${total} passed — sheet`);
putBackConfig();
process.exit(failed ? 1 : 0);
