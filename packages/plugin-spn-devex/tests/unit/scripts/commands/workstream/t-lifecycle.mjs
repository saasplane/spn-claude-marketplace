// `commands/workstream/open.ts` and `close.ts` — opening a workstream from the six-things block and closing it through the
// close gate. Run as the agent types the commands, in a throwaway workspace.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { writeClosingBlock, cli, ownPlugins, dataWorkspace } from "../../../../helpers/workstream-fixture.mjs";
import { workspace } from "../../../../helpers/fixture.mjs";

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
const json = (path) => { const one = JSON.parse(readFileSync(path, "utf8")); return path.endsWith("state.json") ? arcFromWire(one) : one; };

const BLOCK = {
  subject: "probe-reach", goal: "The probe reaches every partner.", whyNow: "Partners ask for it every week.",
  reaches: "The partner sign-in and its pages.", seeFirst: "Sign-in page with probe", limits: "No change to billing.",
};
const WORDS = "I want the probe to reach every partner";

console.log("=== open: a block with one of the six things missing is refused");
{
  const root = workspace("lifecycle-open", {
    ".spndevex/state.json": `${JSON.stringify({ workspace: { name: "saasplane" }, workstreams: { lastNumber: 40 }, debug: { telemetry: false } }, null, 2)}\n`,
  }, [".spndevex/workstreams/closed/012-old-work", ".spndevex/workstreams/open", ".spndevex/workstreams/backlog"]);
  const put = (name, block) => { const file = join(root, name); writeFileSync(file, JSON.stringify(block)); return file; };
  // THE WORKSPACE'S KPI CATALOGUE: a workstream opens naming KPIs from it, or why it moves none.
  mkdirSync(join(root, "spn-ws", "data", "company"), { recursive: true });
  writeFileSync(join(root, "spn-ws", "sprepo.json"), JSON.stringify({ type: "WORKSPACE" }));
  writeFileSync(join(root, "spn-ws", "data", "company", "catalogue.data.json"), JSON.stringify({ metrics: [
    { field: { code: "KPI.ACTIVATION" } }, { field: { code: "KPI.CHURN" } }, { field: { code: "KPI.OLD" }, retired: true }] }));
  const open = (...args) => cli(root, ["workstream", "open", ...args, ...(args.includes("--kpis") || args.includes("--no-kpi") ? [] : ["--kpis", "KPI.ACTIVATION", "--how", "KPI.ACTIVATION=A partner reads it so activation rises"])]);
  const opened = (state) => join(root, ".spndevex", "workstreams", state);

  const { limits, ...short } = BLOCK;
  const refused = open("--file", put("short.json", short), "--note", WORDS);
  ok("[MKT.SCRIPTS.309] a block missing the limits is refused, naming it, and nothing is written",
    refused.code === 1 && refused.out.includes("limits") && !existsSync(join(opened("open"), "041-probe-reach")) && json(join(root, ".spndevex", "state.json")).workstreams.lastNumber === 40, refused.out);

  const noWords = open("--file", put("whole.json", BLOCK));
  ok("[MKT.SCRIPTS.309] no words of the developer is refused", noWords.code !== 0 && !existsSync(join(opened("open"), "041-probe-reach")), noWords.out);

  const noneGiven = cli(root, ["workstream", "open", "--file", put("whole.json", BLOCK), "--note", WORDS]);
  ok("[MKT.SCRIPTS.309] red: a workstream opened with neither `--kpis` nor `--no-kpi` is refused and nothing is written", noneGiven.code !== 0 && /--kpis/.test(noneGiven.out) && !existsSync(join(opened("open"), "041-probe-reach")), noneGiven.out);
  const bothGiven = open("--file", put("whole.json", BLOCK), "--note", WORDS, "--kpis", "KPI.CHURN", "--no-kpi", "none");
  ok("[MKT.SCRIPTS.309] red: both `--kpis` and `--no-kpi` is refused", bothGiven.code !== 0 && /together/.test(bothGiven.out) && !existsSync(join(opened("open"), "041-probe-reach")), bothGiven.out);
  const typo = open("--file", put("whole.json", BLOCK), "--note", WORDS, "--kpis", "KPI.ACTIVTION");
  ok("[MKT.SCRIPTS.309] red: an unknown KPI code is refused by name with the nearest code", typo.code !== 0 && typo.out.includes("KPI.ACTIVTION") && typo.out.includes("nearest is `KPI.ACTIVATION`") && !existsSync(join(opened("open"), "041-probe-reach")), typo.out);
  const retired = open("--file", put("whole.json", BLOCK), "--note", WORDS, "--kpis", "KPI.OLD");
  ok("[MKT.SCRIPTS.309] red: a retired KPI code is refused by name", retired.code !== 0 && retired.out.includes("KPI.OLD") && retired.out.includes("retired") && !existsSync(join(opened("open"), "041-probe-reach")), retired.out);

  const noHow = open("--file", put("whole.json", BLOCK), "--note", WORDS, "--kpis", "KPI.CHURN");
  ok("[MKT.SCRIPTS.309] red: a KPI with no how is refused and nothing is written", noHow.code !== 0 && /no `how`/.test(noHow.out) && !existsSync(join(opened("open"), "041-probe-reach")), noHow.out);
  const noBasis = open("--file", put("whole.json", BLOCK), "--note", WORDS, "--kpis", "KPI.CHURN", "--how", "KPI.CHURN=A x so y", "--expected", "KPI.CHURN=4");
  ok("[MKT.SCRIPTS.309] red: an estimate with no basis is refused", noBasis.code !== 0 && /no `basis`/.test(noBasis.out) && !existsSync(join(opened("open"), "041-probe-reach")), noBasis.out);

  const made = open("--file", put("whole.json", BLOCK), "--note", WORDS);
  const folder = join(opened("open"), "041-probe-reach");
  ok("[MKT.SCRIPTS.309] the next number is taken above the recorded one and the folder is made", made.code === 0 && existsSync(join(folder, "approach.html")), made.out);
  ok("[MKT.SCRIPTS.309] the number is recorded, and the other nodes of the state file are kept",
    json(join(root, ".spndevex", "state.json")).workstreams.lastNumber === 41 && json(join(root, ".spndevex", "state.json")).debug.telemetry === false);
  const written = existsSync(join(folder, "value.json")) ? json(join(folder, "value.json")) : {};
  ok("[MKT.SCRIPTS.309] the value file is written at open with the KPIs given, no noKpi and no stream", JSON.stringify(written.kpis) === '[{"kpi":"KPI.ACTIVATION","how":"A partner reads it so activation rises"}]' && written.noKpi === null && !("stream" in written), JSON.stringify(written));
  const page = existsSync(join(folder, "approach.html")) ? readFileSync(join(folder, "approach.html"), "utf8") : "";
  ok("[MKT.SCRIPTS.309] the approach page is written from the block", page.includes("041 Probe Reach") && page.includes(BLOCK.whyNow) && page.includes(BLOCK.limits) && page.includes(BLOCK.reaches), page.slice(0, 200));
  ok("[MKT.SCRIPTS.402] the new page reads Why, What, Plan, How, Open, with the arcs table and the progress block in the Plan section between What and How",
    /<section id="arcs"[^>]*>\s*<div class="sds-section-head"><h2>Plan<\/h2><\/div>[\s\S]*<table>[\s\S]*spn:generated progress[\s\S]*<\/section>/.test(page) && !page.includes("<h3 id=\"h9\">Cycles")
      && page.indexOf("<h2>What</h2>") < page.indexOf("<h2>Plan</h2>") && page.indexOf("<h2>Plan</h2>") < page.indexOf("<h2>How</h2>") && page.indexOf("<h2>How</h2>") < page.indexOf("<h2>Open"), page.slice(page.indexOf("<h2>Plan")));
  const arc = join(folder, "arcs", "ideate");
  ok("[MKT.SCRIPTS.483] the ideate arc is opened for what the developer wants to see first, with the title, subject and goal N001 had", existsSync(join(arc, "state.json")) && json(join(arc, "state.json")).title === BLOCK.seeFirst
    && json(join(arc, "state.json")).subject === BLOCK.subject && json(join(arc, "state.json")).goal === BLOCK.seeFirst);
  ok("[MKT.SCRIPTS.309] the developer's words are in the ideate arc's log", existsSync(join(arc, "log.jsonl")) && readFileSync(join(arc, "log.jsonl"), "utf8").includes(WORDS));
  const followUps = join(folder, "arcs", "follow-ups");
  const followData = existsSync(join(followUps, "state.json")) ? json(join(followUps, "state.json")) : {};
  ok("[MKT.SCRIPTS.483] the follow-up arc is opened PROPOSED with its title, subject and goal, and no rows",
    followData.title === "Follow-ups" && followData.subject === "follow-ups" && followData.status === "PROPOSED" && followData.rows?.length === 0
      && followData.goal === "The workstream's one follow-up arc: it collects what the other arcs do not need, is reviewed once they have all landed, and builds what is kept.", JSON.stringify(followData).slice(0, 300));
  ok("[MKT.SCRIPTS.483] no N001 is written, and no arc carries a stored kind", !existsSync(join(folder, "arcs", "N001")) && followData.kind === undefined && json(join(arc, "state.json")).kind === undefined);

  const again = open("--file", put("again.json", { ...BLOCK, subject: "second-one" }), "--note", WORDS);
  ok("[MKT.SCRIPTS.309] the next workstream takes the next number", again.code === 0 && existsSync(join(opened("open"), "042-second-one")) && json(join(root, ".spndevex", "state.json")).workstreams.lastNumber === 42, again.out);

  const ideate = open("--file", put("ideate.json", { ...BLOCK, subject: "shape-first" }), "--note", WORDS, "--kind", "ideate");
  ok("[MKT.SCRIPTS.483] red: `workstream open` takes no `--kind`", ideate.code !== 0 && ideate.out.includes("--kind") && !existsSync(join(opened("open"), "043-shape-first")) && json(join(root, ".spndevex", "state.json")).workstreams.lastNumber === 42, ideate.out);

  const noBlocker = open("--file", put("third.json", { ...BLOCK, subject: "third-one" }), "--note", WORDS, "--backlog", " ");
  ok("[MKT.SCRIPTS.309] a backlog workstream without its blocker is refused", noBlocker.code === 1 && noBlocker.out.includes("blocker") && !existsSync(join(opened("backlog"), "043-third-one")), noBlocker.out);
  const parked = open("--file", put("third.json", { ...BLOCK, subject: "third-one" }), "--note", WORDS, "--backlog", "the partner contract is not signed");
  ok("[MKT.SCRIPTS.309] a backlog workstream with its blocker is opened in backlog", parked.code === 0 && existsSync(join(opened("backlog"), "043-third-one", "approach.html")), parked.out);
}

console.log("\n=== close: an unfinished plan refuses it");
{
  const rows = [
    { id: "1", parent: "N001", title: "write the book", kind: "change", repo: "spn-x", work: "DOCS", blockedBy: [], touches: ["spn-x:docs"], state: "landed", entries: ["E1"] },
  ];
  const { root, ws } = await dataWorkspace("lifecycle-close", { rows, placed: true });
  const closed = join(root, ".spndevex", "workstreams", "closed", "031-probe");
  const entry = { id: "E1", op: "edit", file: "spn-x:docs/a.md", what: "change E1", decidedBy: ["q1"], facts: ["f1"], then: [], rules: [], callers: [], tiers: { unit: ["T.E1.01"] }, docs: [], book: [], trace: "why E1", judged: false };
  const sheetIn = join(root, "sheet-in.json");
  writeFileSync(sheetIn, JSON.stringify({ schemaVersion: 1, releaseChain: ["spn-x"], dependsOn: [], stack: { folder: "the spn-x checkout", dmo: "none", reset: "from empty" }, entries: [entry] }));
  cli(root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  cli(root, ["workstream", "sheet", "write", "N001", "--file", sheetIn]);
  const planned = cli(root, ["workstream", "go", "write", "N001"]);
  const before = readFileSync(join(ws, "approach.html"), "utf8");
  const checked = cli(root, ["workstream", "go", "check", "N001"]);
  const partsHolding = json(join(ws, "arcs", "N001", "go.json")).parts.filter((part) => part.entries.includes("N001/E1")).map((part) => part.id);
  ok("[MKT.SCRIPTS.320] an entry a landed row holds is planned in no part, and go check does not name it",
    planned.code === 0 && !partsHolding.length && checked.code === 0 && !checked.out.includes("held by no part"), `${partsHolding.join(", ")}\n${planned.out}\n${checked.out}`);

  // A WORKSTREAM CLOSES ONLY ONCE EVERY SUGGESTION IS DECIDED, PARKED OR DROPPED (RULE.DEVEX.WORKSPACE.489).
  const suggestionsFile = join(ws, "suggestions.jsonl");
  const suggest = (list) => writeFileSync(suggestionsFile, list.map((one) => JSON.stringify({ preview: null, words: null, ...one })).join("\n") + "\n");
  suggest([{ id: "s1", title: "a suggestion nobody has decided, with a title that runs on well past sixty characters in all", state: "raised" }, { id: "s2", title: "shaped, not decided", state: "shaped", arc: "N001" },
    { id: "s3", title: "settled", state: "decided" }, { id: "s4", title: "Retrospective · command:x fails", state: "raised" }]);
  const held = cli(root, ["workstream", "close", "031"]);
  ok("[MKT.SCRIPTS.406] a close refuses while a suggestion, the retrospective's own included, reads raised or shaped, naming each as S<n> with its title cut to about sixty characters, the rule, and that nothing was changed",
    held.code === 1 && held.out.includes('S1 "a suggestion nobody has decided, with a title that runs o..."') && held.out.includes('S2 "shaped, not decided"') && !held.out.includes("S3") && held.out.includes("S4")
      && held.out.includes("RULE.DEVEX.WORKSPACE.489") && held.out.includes("Nothing was changed") && !existsSync(closed) && existsSync(ws) && readFileSync(join(ws, "approach.html"), "utf8") === before, held.out);
  suggest([{ id: "s1", title: "decided now", state: "decided", landedIn: "docs/a.md#1" }, { id: "s2", title: "parked now", state: "parked" }, { id: "s3", title: "dropped now", state: "dropped" }, { id: "s4", title: "Retrospective · command:x fails", state: "decided", landedIn: "docs/a.md#1" }]);
  const noBlock = cli(root, ["workstream", "close", "031"]);
  ok("[MKT.SCRIPTS.398] a page with no closing block refuses the close, naming the shape, the rule and that nothing was changed, before the go is read",
    noBlock.code === 1 && noBlock.out.includes("no closing block") && noBlock.out.includes("What we delivered") && noBlock.out.includes("What we learned") && noBlock.out.includes("Thank you")
      && noBlock.out.includes("sds-note") && noBlock.out.includes("RULE.DEVEX.WORKSPACE.206") && noBlock.out.includes("Nothing was changed") && !existsSync(closed) && existsSync(ws)
      && readFileSync(join(ws, "approach.html"), "utf8") === before, noBlock.out);
  writeClosingBlock(ws);
  const withBlock = readFileSync(join(ws, "approach.html"), "utf8");
  writeFileSync(join(ws, "approach.html"), withBlock.replace("What we delivered", "What was delivered").replace("What we learned", "What was learned"));
  const oldWords = cli(root, ["workstream", "close", "031"]);
  ok("[MKT.SCRIPTS.398] a page whose block reads `What was delivered` is refused as having no closing block, and the folder stays",
    oldWords.code === 1 && oldWords.out.includes("no closing block") && !existsSync(closed) && existsSync(ws), oldWords.out);
  writeFileSync(join(ws, "approach.html"), withBlock);
  const refused = cli(root, ["workstream", "close", "031"]);
  ok("[MKT.SCRIPTS.310] a plan with a part not landed refuses the close, and the folder stays", planned.code === 0 && refused.code === 1 && /go|part/.test(refused.out) && !existsSync(closed) && existsSync(ws), `${planned.out}\n${refused.out}`);
  ok("[MKT.SCRIPTS.310] a refused close leaves the approach page as it was", readFileSync(join(ws, "approach.html"), "utf8") === withBlock);

  const plan = join(ws, "arcs", "N001", "go.json");
  const data = json(plan);
  writeFileSync(plan, JSON.stringify({ ...data, parts: data.parts.map((part) => ({ ...part, state: "landed" })) }, null, 2));
  const arcFile = join(ws, "arcs", "N001", "state.json");
  const arcData = json(arcFile);
  writeFileSync(arcFile, JSON.stringify({ ...arcData, rows: arcData.rows.map((row) => ({ ...row, state: "landed" })) }, null, 2));
  // THE RETROSPECTIVE'S OWN SUGGESTIONS HOLD THE CLOSE (RULE.DEVEX.WORKSPACE.489): the first close raises them and refuses; the developer decides them; the next passes.
  const first = cli(root, ["workstream", "close", "031"]);
  const raisedNow = readFileSync(suggestionsFile, "utf8").trim().split("\n").map((line) => lineFromWire("suggestions.jsonl", JSON.parse(line))).filter((one) => one.title.startsWith("Retrospective · ") && one.state === "raised");
  ok("[MKT.SCRIPTS.432] the retrospective's own raised suggestions refuse the close that raised them, naming each, and nothing moves",
    first.code === 1 && raisedNow.length >= 1 && raisedNow.every((one) => first.out.includes(`S${one.id.slice(1)} `)) && first.out.includes("RULE.DEVEX.WORKSPACE.489") && !existsSync(closed) && existsSync(ws), first.out);
  const countBefore = readFileSync(suggestionsFile, "utf8").trim().split("\n").length;
  suggest(readFileSync(suggestionsFile, "utf8").trim().split("\n").map((line) => ({ ...lineFromWire("suggestions.jsonl", JSON.parse(line)), state: "decided", landedIn: "docs/a.md#1" })));
  const done = cli(root, ["workstream", "close", "031"]);
  const keptTitles = existsSync(join(closed, "suggestions.jsonl")) ? readFileSync(join(closed, "suggestions.jsonl"), "utf8").trim().split("\n").length : -1;
  ok("[MKT.SCRIPTS.432] once the developer has decided them the next close raises none again and passes", done.code === 0 && keptTitles === countBefore, `${keptTitles} ${countBefore}\n${done.out}`);
  const moved = join(closed, "approach.html");
  ok("[MKT.SCRIPTS.310] a whole, landed go closes: the folder moves into closed", done.code === 0 && existsSync(moved) && !existsSync(ws), done.out);
  const page = existsSync(moved) ? readFileSync(moved, "utf8") : "";
  ok("[MKT.SCRIPTS.310] the approach page is stamped DONE", /sds-done">[^<]*DONE</.test(page) && !page.includes("PLANNING</span>"), page.slice(0, 600));
  ok("[MKT.SCRIPTS.394] the close ends with the line that asks for the closing message, naming its shape",
    done.out.split("\n").some((line) => line.startsWith("Next: write the closing message now:") && ["# 🚀", "is closed", "&nbsp;", "What we delivered", "What we learned", "Thank you 👍", "retired", "RULE.DEVEX.WORKSPACE.206"].every((word) => line.includes(word)) && !line.includes("✈️"))
      && done.out.indexOf("approach page stamped DONE") < done.out.indexOf("Next: write the closing message"), done.out);
}

console.log("\n=== go write: a release order line that is not a repository's name refuses the plan");
{
  const rows = [
    { id: "1", parent: "N001", title: "write the book", kind: "change", repo: "spn-x", work: "DOCS", blockedBy: [], touches: ["spn-x:docs"], state: "ready", entries: ["E1"] },
  ];
  const { root, ws } = await dataWorkspace("lifecycle-chain", { rows, placed: true });
  const entry = { id: "E1", op: "edit", file: "spn-x:docs/a.md", what: "change E1", decidedBy: ["q1"], facts: ["f1"], then: [], rules: [], callers: [], tiers: {}, docs: [], book: [], trace: "why E1", judged: false };
  const sheetIn = join(root, "sheet-in.json");
  writeFileSync(sheetIn, JSON.stringify({ schemaVersion: 1, releaseChain: ["spn-x: one docs pull request into develop"], dependsOn: [], stack: { folder: "the spn-x checkout", dmo: "none", reset: "from empty" }, entries: [entry] }));
  cli(root, ["workstream", "fact", "write", "N001", "--source", "spn-x/a.ts", "--fact", "a is 1", "--used-by", "1"]);
  cli(root, ["workstream", "sheet", "write", "N001", "--file", sheetIn]);
  const refused = cli(root, ["workstream", "go", "write", "N001"]);
  ok("[MKT.SCRIPTS.321] a release order line that is not a repository's name is refused, naming it, and no plan is written",
    refused.code === 1 && refused.out.includes("not a repository's name") && !existsSync(join(ws, "arcs", "N001", "go.json")), refused.out);
}

console.log(`\n${total - failed}/${total} passed`);
putBackConfig();
process.exit(failed ? 1 : 0);
