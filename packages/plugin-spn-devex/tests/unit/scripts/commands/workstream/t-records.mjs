// `workstream overview | page | deliverable | decision | change | release | fact | correction` — the records of a workstream of the `spn-workstreams` dataset, each
// written by its command through the dataset command (the stand-in `spnutils` of `helpers/bin/`), one file a record, every id a digit string.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { branchRepo, workspace } from "../../../../helpers/fixture.mjs";
import { STAND_IN_BIN, cli, writeCatalogue } from "../../../../helpers/workstream-fixture.mjs";
import { DELIVERABLE_KINDS, deciderFault, parseTold, nextId, supportAtLeast, writeWords, folderOf, isDigitId, SUPPORT_PIN } from "../../../../../src/scripts/lib/workstream-records.ts";
import { overviewFaults } from "../../../../../src/scripts/commands/workstream/overview.ts";
import { missingRepositories } from "../../../../../src/scripts/lib/workstream-trees.ts";
import { pageFaults } from "../../../../../src/scripts/commands/workstream/page.ts";
import { copiedLines, overviewNote, shapeNote } from "../../../../../src/scripts/lib/page-notes.ts";
import { WORKSTREAM_TEMPLATES, keptNote, readTemplate } from "../../../../../src/scripts/lib/page-template.ts";
import { noteNotes, proofsOf } from "../../../../../src/scripts/commands/workstream/release.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

console.log("\n=== the records and their words, pure");
ok("[MKT.SCRIPTS.760] green: a record type's folder is its code in lowercase with dashes", folderOf("page") === "workstreams-page" && folderOf("workstream") === "workstreams-workstream" && folderOf("deliverable") === "workstreams-deliverable");
ok("[MKT.SCRIPTS.760] green: an id is the next digit string of its type", nextId("/nowhere", "decision") === "1" && isDigitId("55") && !isDigitId("055") && !isDigitId("55-search"));
const words = writeWords("page", { id: "3", isActive: true, workstreamId: "55", title: "Search", order: 2, body: "file:body.md" }, true, {});
ok("[MKT.SCRIPTS.760] green: a write sets each member as JSON, so a digit string stays a string, and clears an untold text member on an add",
  words.slice(0, 6).join(" ") === "data record add spn-workstreams WORKSTREAMS_PAGE --id" && words.includes('workstreamId="55"') && words.includes("order=2") && words.includes("body=null"), words.join(" "));
const update = writeWords("overview", { id: "55", goal: "g" }, false, { body: "/tmp/b.md" });
ok("[MKT.SCRIPTS.760] green: an update names the id and takes a text member as @<file>", update.slice(0, 6).join(" ") === "data record update spn-workstreams WORKSTREAMS_OVERVIEW 55" && update.includes("body=@/tmp/b.md"));
const body = "## Why\nIt costs.\n## What\nA picture.\n## How\nPieces.\n## Risks\nNone.\n";
ok("[MKT.SCRIPTS.760] green: an Overview reads Why, What, How and Risks", overviewFaults(body).length === 0);
ok("[MKT.SCRIPTS.760] red: an Overview out of order, or with a heading empty, is refused", overviewFaults("## What\nx\n## Why\nx\n## How\nx\n## Risks\nx\n").length > 0 && overviewFaults(body.replace("Pieces.", "")).length > 0);
ok("[MKT.SCRIPTS.760] green: a domain page reads Today, Proposed and Where it lands; a custom page needs a heading of its own",
  pageFaults("APPS", "## Today\nx\n## Proposed\n### Orders\nx\n## Where it lands\nx\n").length === 0 && pageFaults("CUSTOM", "## A study\nx\n").length === 0 && pageFaults("APPS", "## A study\nx\n").length > 0);
ok("[RULE.DEVEX.WORKSPACE.800] red: an Overview or a domain page not written under its template's headings is refused", overviewFaults("## Why\nx\n").length > 0 && pageFaults("SURFACE", "## Today\nx\n").length > 0);
{
  const how = (inside) => body.replace("Pieces.", `Pieces.\n\n${inside}`);
  const tree = (lines, lang = "tree") => `### What changes where\n\n\`\`\`${lang}\n${lines.join("\n")}\n\`\`\``;
  const good = ["spn-foundation/   changed · its own chapter", "spn-platform-ts/", "  packages/", "    module-server-sch-ts/   new · the module", "  apps/   changed · mounted"];
  const page = (lang) => `## Today\nx\n## Proposed\nx\n## Where it lands\nOne line.\n\n\`\`\`${lang}\nspn-hiring-ts/\n  packages/\n    index.ts  new · jobs\n\`\`\`\n`;
  ok("[RULE.DEVEX.WORKSPACE.800] green: How holds What changes where with a folder tree, and any other heading of its own", overviewFaults(how(tree(good))).length === 0 && overviewFaults(how("### The parts\n\nx")).length === 0, overviewFaults(how(tree(good))).join("; "));
  ok("[RULE.DEVEX.WORKSPACE.800] red: What changes where with no tree, a file, a third level, or a note that says neither new, changed nor removed is refused",
    [how("### What changes where\n\nWords."), how(tree(["spn-a/", "  package.json   changed · x"])), how(tree(["spn-a/", "  b/", "    c/", "      d/   new · x"])), how(tree(["spn-a/   gone · x"]))].every((one) => overviewFaults(one).length === 1));
  ok("[RULE.DEVEX.WORKSPACE.238] red: a folder tree in a text fence is refused on an Overview and on a page", /```tree/.test(overviewFaults(how(tree(good, "text"))).join()) && /```tree/.test(pageFaults("APPS", page("text")).join()));
  ok("[RULE.DEVEX.WORKSPACE.238] green: a page's tree fence stands, and so does a text fence that is no folder tree", pageFaults("APPS", page("tree")).length === 0 && pageFaults("APPS", page("tree").replace("One line.", "```text\na record is saved\n  ↓\n```")).length === 0);
  ok("[RULE.DEVEX.WORKSPACE.800] green: a repository the pages name and the Overview's tree misses is named", missingRepositories(how(tree(good)), [page("tree")]).join() === "spn-hiring-ts" && missingRepositories(how(tree([...good, "spn-hiring-ts/   new · jobs"])), [page("tree")]).length === 0);
}
{
  const page = (proposed) => `## Today\nThe contract stands.\n## Proposed\n### Orders\n${proposed}\n## Where it lands\nThe contract, here.\n`;
  const told = page("The order contract gains a due date.");
  ok("[RULE.DEVEX.WORKSPACE.801] red: a Proposed that changes a contract or a screen in words alone gets a note", /shows none/.test(shapeNote("APPS", told)) && /surface-tree/.test(shapeNote("SURFACE", page("The order screen gains a tab."))));
  ok("[RULE.DEVEX.WORKSPACE.801] red: a folder tree and a code name in a sentence are not the contract", /shows none/.test(shapeNote("APPS", page("The contract gains `dueAt`.\n\n```tree\nsrc/\n```"))));
  ok("[RULE.DEVEX.WORKSPACE.801] green: a diff, a code fence, a table of its fields or a figure is the shape a contract needs",
    ["```diff lang=ts\n+ dueAt: string;\n```", "```ts\ntype Order = {};\n```", "| Field | Holds |\n| --- | --- |\n| `dueAt` | the day |", "```dg\n{}\n```"].every((shape) => shapeNote("APPS", page(`The contract gains a due date.\n\n${shape}`)) === ""));
  ok("[RULE.DEVEX.WORKSPACE.801] green: a surface tree is the shape a screen needs, and a custom page or a proposal of neither gets no note",
    shapeNote("SURFACE", page("The order screen.\n\n::surface-tree[Orders]{src=assets/trees/orders.tree.json}")) === "" && shapeNote("CUSTOM", told) === "" && shapeNote("PRODUCT", page("A buyer sees the day it arrives.")) === "");
  const sample = "<!-- a comment of more than eight words that is never a line -->\nWhen a class is full, you can ask for the next free seat.\n- Short line here.\n";
  ok("[RULE.DEVEX.WORKSPACE.837] red: a line of a sample kept on a page is found, as a bullet too", copiedLines("x\n- When a class is full, you can ask for the next free seat.\n", sample).map((one) => one.line).join() === "2");
  ok("[RULE.DEVEX.WORKSPACE.837] green: a short line both hold and a page of its own words are no copy", copiedLines("Short line here.\nA page in its own words, long enough to be read as one.\n", sample).length === 0);
  ok("[RULE.DEVEX.WORKSPACE.801] green: a proposal for the design language changes no one screen, so it owes no picture of one",
    shapeNote("SURFACE", page("x").replace("### Orders\nx", "### Design language\nEvery dialog takes the quiet frame.")) === "");
  const table = "| What could go wrong | What is done about it |\n| --- | --- |\n| A lead sends the same long list twice by mistake | Checked. |\n";
  ok("[RULE.DEVEX.WORKSPACE.837] green: the head row of a sample's table is the shape of a page and no line copied; a row under it is",
    copiedLines("| What could go wrong | What is done about it |\n| --- | --- |\n", table).length === 0 && copiedLines(table, table).length === 1);
}
{
  const told = "## Why\nx\n## What\nx\n### Apps\nOne sentence.\n#### Sending a list\nToday one address is sent at a time. A list is checked whole first.\n#### Reminders\nA reminder goes out.\n## How\nx\n## Risks\nx\n";
  const said = overviewNote(told, ["APPS", "INFRA", "INFRA", "CUSTOM"]);
  ok("[RULE.DEVEX.WORKSPACE.797] red: a subject of What told in one sentence, and a domain with a page and no word in What, are named and refuse nothing",
    /#### Reminders/.test(said) && !/Sending a list/.test(said) && /says nothing of Infra,/.test(said) && !/Apps/.test(said), said);
  ok("[RULE.DEVEX.WORKSPACE.797] green: an Overview whose subjects are told and whose domains all stand gets no note", overviewNote(told.replace("A reminder goes out.", "Nobody is reminded today. A reminder goes out after three days."), ["APPS"]) === "");
  // Each page of a workstream has a template of its own, and what is left of it on a page is named.
  ok("[RULE.DEVEX.WORKSPACE.554] green: every page of a workstream has its template, which says how it is written", ["OVERVIEW", ...Object.keys(DELIVERABLE_KINDS), "DELIVERY"].every((one) => (readTemplate(WORKSTREAM_TEMPLATES[one])?.instructions ?? "").length > 400));
  ok("[RULE.DEVEX.WORKSPACE.560] red: a placeholder and a word of the template's head left on a page are named", /\{Domain\}/.test(keptNote(WORKSTREAM_TEMPLATES.OVERVIEW, "### {Domain}\n")) && /agentInstructions/.test(keptNote(WORKSTREAM_TEMPLATES.OVERVIEW, '"agentInstructions": "x"\n')));
  ok("[MKT.SCRIPTS.763] red: a breaking release whose note has no move is told where the steps go; green: one that has it, or breaks nothing, is not",
    /## The move/.test(noteNotes([{ impact: "BREAKING" }], "You can now send a list.\n")) && noteNotes([{ impact: "BREAKING" }], "x\n\n## The move\n\n1. y\n") === "" && noteNotes([{ impact: "FEATURE" }], "x\n") === "");
}
ok("[MKT.SCRIPTS.763] green: a proof is passed of total", proofsOf(["4=3/5"]).get("4")?.passed === 3);
ok("[MKT.SCRIPTS.763] red: more passed than total is refused", (() => { try { proofsOf(["4=6/5"]); return false; } catch { return true; } })());

console.log("\n=== only the decider decides");
ok("[MKT.SCRIPTS.761] red: another login is refused", /ana's to decide/.test(deciderFault({ id: "1", decider: null, status: "OPEN" }, "ana", "bo") ?? ""));
ok("[MKT.SCRIPTS.761] green: the named decider decides", deciderFault({ id: "1", decider: "bo", status: "OPEN" }, "ana", "bo") === null);
ok("[MKT.SCRIPTS.761] red: an answered decision is not decided again", /already ANSWERED/.test(deciderFault({ id: "1", decider: null, status: "ANSWERED" }, "ana", "ana") ?? ""));
ok("[MKT.SCRIPTS.761] green: a told line is the quote and what it binds", parseTold("# c\nRetire the arc? | Q4\nKeep it\n")[0].binds === "Q4" && parseTold("only one part")[0].binds === null && "fault" in parseTold("| no quote"));

console.log("\n=== the commands write the dataset");
{
  const root = workspace("records-cli", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
  writeCatalogue(root, [{ code: "SRC.LATENCY" }]);
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
  writeFileSync(join(records, "workstreams-workstream", "51.json"), JSON.stringify({ id: "51", number: 51, subject: "x", owner: "ana", status: "OPEN" }));
  writeFileSync(join(records, "workstreams-workstream", "52.json"), JSON.stringify({ id: "52", number: 52, subject: "y", owner: "ana", status: "OPEN" }));
  const mk = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n`); return file; };
  const as = (login, extra = {}) => (...args) => cli(root, ["workstream", ...args], { GIT_CONFIG_GLOBAL: mk(login), ...extra });
  const ana = as("ana"), bo = as("bo");
  const rec = (folder, id) => JSON.parse(readFileSync(join(records, folder, `${id}.json`), "utf8"));
  const idOf = (out, kind) => new RegExp(`${kind} (\\d+)`).exec(out)?.[1];
  const file = (name, text) => { const at = join(root, name); writeFileSync(at, text); return at; };

  const overview = ana("overview", "write", "51", "--goal", "Find a record fast", "--done-when", "p95 under 300 ms", "--kpis", "SRC.LATENCY", "--how", "SRC.LATENCY=A search reads one index so it answers fast", "--file", file("ov.md", body));
  ok("[MKT.SCRIPTS.760] green: overview write writes the Overview under the workstream's id, its body by reference, and one Measure", overview.code === 0
    && rec("workstreams-overview", "51").goal === "Find a record fast" && rec("workstreams-overview", "51").body === "file:body.md" && rec("workstreams-measure", "1").kpiId === "SRC.LATENCY", overview.out);
  ok("[MKT.SCRIPTS.760] green: overview write names the products the workstream is for, and leaves the member out where none is given", !("productIds" in rec("workstreams-workstream", "51"))
    && ana("overview", "write", "51", "--products", "atelier,studio").code === 0 && rec("workstreams-workstream", "51").productIds.join() === "atelier,studio");
  ok("[MKT.SCRIPTS.760] red: only the owner writes the Overview", bo("overview", "write", "51", "--goal", "g").code !== 0);
  ok("[MKT.SCRIPTS.760] red: a KPI the catalogue lacks is refused", ana("overview", "write", "51", "--kpis", "NOPE.X", "--how", "NOPE.X=A b so c").code !== 0);

  const page = ana("page", "add", "51", "--domain", "APPS", "--title", "Apps", "--description", "The search module.");
  const pageId = idOf(page.out, "page");
  ok("[MKT.SCRIPTS.760] green: page add writes a page record through the dataset command and an event line", page.code === 0 && pageId === "1"
    && rec("workstreams-page", pageId).domain === "APPS" && rec("workstreams-page", pageId).workstreamId === "51" && existsSync(join(records, "workstreams-page", pageId, "events.jsonl")), page.out);
  ok("[MKT.SCRIPTS.760] green: a domain holds more than one page", ana("page", "add", "51", "--domain", "APPS", "--title", "Again").code === 0);
  ok("[MKT.SCRIPTS.760] red: a domain page whose body lacks its headings is refused", ana("page", "write", pageId, "--file", file("bad.md", "## Notes\nx\n")).code !== 0);
  ok("[MKT.SCRIPTS.760] green: page write takes the body as @<file>", ana("page", "write", pageId, "--file", file("pg.md", "## Today\nx\n## Proposed\n### Search module\nx\n## Where it lands\nx\n")).code === 0
    && existsSync(join(records, "workstreams-page", pageId, "body.md")));
  const custom = ana("page", "add", "51", "--domain", "CUSTOM", "--title", "A study");
  const deliverable = ana("deliverable", "add", pageId, "--kind", "MODULE", "--title", "Search module", "--new");
  const delId = idOf(deliverable.out, "deliverable");
  ok("[MKT.SCRIPTS.760] green: deliverable add writes a deliverable of its page's domain list", deliverable.code === 0 && rec("workstreams-deliverable", delId).kind === "MODULE" && rec("workstreams-deliverable", delId).isNew === true, deliverable.out);
  ok("[MKT.SCRIPTS.760] red: a kind outside the page's domain is refused", ana("deliverable", "add", pageId, "--kind", "SCREEN", "--title", "x").code !== 0);
  ok("[MKT.SCRIPTS.760] red: a custom page holds no deliverable", ana("deliverable", "add", idOf(custom.out, "page"), "--kind", "MODULE", "--title", "x").code !== 0);
  ok("[MKT.SCRIPTS.760] green: deliverable write links its page on the repository's site", ana("deliverable", "write", delId, "--link", "https://docs.test/search").code === 0 && rec("workstreams-deliverable", delId).link === "https://docs.test/search");

  const dec = ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "Which engine", "--words", "Which engine first?", "--deliverable", delId);
  const decId = /Q(\d+)/.exec(dec.out)?.[1];
  ok("[MKT.SCRIPTS.761] green: a question is raised OPEN with its title, its words and its deliverables", dec.code === 0 && rec("workstreams-decision", decId).status === "OPEN" && rec("workstreams-decision", decId).deliverableIds[0] === delId, dec.out);
  const stranger = bo("decision", "answer", decId, "--words", "yes");
  ok("[MKT.SCRIPTS.761] red: a login that is not the owner cannot decide", stranger.code !== 0 && /ana's to decide/.test(stranger.out), stranger.out);
  const unread = ana("decision", "answer", decId, "--words", "OpenSearch");
  ok("[RULE.DEVEX.AGENT.242] red: a decision about a deliverable waits for its lenses' findings", unread.code !== 0 && /ARCHITECT, SERVER_DEV, WEB_DEV/.test(unread.out), unread.out);
  ok("[RULE.DEVEX.AGENT.242] green: each lens's finding is recorded on the decision, and an unknown lens is refused", ["architect", "server-dev", "web-dev"].every((lens) => ana("finding", "add", decId, "--lens", lens, "--words", "nothing found").code === 0)
    && ana("finding", "add", decId, "--lens", "poet", "--words", "x").code !== 0);
  ok("[MKT.SCRIPTS.761] green: the owner answers, in the decider's words", ana("decision", "answer", decId, "--words", "OpenSearch").code === 0 && rec("workstreams-decision", decId).status === "ANSWERED" && rec("workstreams-decision", decId).answer === "OpenSearch");
  ok("[RULE.DEVEX.AGENT.242] red: an answered decision is said to need no work only with a reason of three words", ana("decision", "no-work", decId, "--reason", "fine").code !== 0 && !rec("workstreams-decision", decId).noWork);
  ok("[RULE.DEVEX.AGENT.242] green: an answered decision that needs no work holds its reason", ana("decision", "no-work", decId, "--reason", "keeps what is there").code === 0 && rec("workstreams-decision", decId).noWork === "keeps what is there");
  const open = /Q(\d+)/.exec(ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "t", "--words", "something").out)?.[1];
  ok("[MKT.SCRIPTS.762] red: a change from an OPEN decision is refused", /only from an ANSWERED/.test(ana("change", "open", "51", "--reach", "PRODUCT", "--words", "w", "--impact", "ADDITIVE", "--decision", open).out));
  ok("[MKT.SCRIPTS.762] red: a change names its impact", ana("change", "open", "51", "--reach", "PRODUCT", "--words", "w", "--decision", decId).code !== 0);
  ok("[MKT.SCRIPTS.762] red: a change's KPIs are among its workstream's Measures", ana("change", "open", "51", "--reach", "PRODUCT", "--words", "w", "--impact", "ADDITIVE", "--decision", decId, "--kpis", "SRC.OTHER").code !== 0);
  const foreignId = /Q(\d+)/.exec(ana("decision", "add", "52", "--kind", "QUESTION", "--answered", "--words", "of the other workstream").out)?.[1];
  const other = ana("change", "open", "51", "--reach", "PRODUCT", "--words", "w", "--impact", "ADDITIVE", "--decision", foreignId, "--deliverable", delId);
  ok("[MKT.SCRIPTS.762] red: a change takes no decision, deliverable or release of another workstream", other.code !== 0 && /not 51's/.test(other.out), other.out);
  {
    const gapId = /[QS](\d+)/.exec(ana("decision", "raise", "51", "--kind", "SUGGESTION", "--title", "Add a cache", "--words", "A cache in front of the search.").out)?.[1];
    ana("decision", "answer", gapId, "--words", "ok, go ahead");
    const refusedOwn = ana("change", "open", "51", "--reach", "PRODUCT", "--words", "a cache", "--impact", "ADDITIVE", "--decision", gapId);
    ok("[RULE.DEVEX.WORKSPACE.824] red: a change resting only on the agent's own suggestion answered by a bare assent is refused", rec("workstreams-decision", gapId).raisedBy === "agent" && refusedOwn.code !== 0 && /own words/.test(refusedOwn.out), refusedOwn.out);
    const loose = /S(\d+)/.exec(ana("decision", "raise", "51", "--kind", "SUGGESTION", "--title", "Trim the log", "--words", "Keep one week of the log.").out)?.[1];
    const inForm = ana("decision", "drop", `S${loose}`, "--words", "not wanted");
    ok("[MKT.SCRIPTS.762] green: a decision of the dataset is named by the number every message shows, `S<n>`", inForm.code === 0 && rec("workstreams-decision", loose).status === "DROPPED" && inForm.out.includes(`S${loose} `), inForm.out);
  }
  const opened = ana("change", "open", "51", "--reach", "PRODUCT", "--words", "add the search module", "--impact", "ADDITIVE", "--decision", decId, "--deliverable", delId, "--kpis", "SRC.LATENCY");
  const changeId = idOf(opened.out, "change");
  ok("[MKT.SCRIPTS.762] green: a change opens from an ANSWERED decision with its impact, no proof and no pull request yet", opened.code === 0
    && rec("workstreams-change", changeId).impact === "ADDITIVE" && rec("workstreams-change", changeId).proof === null && rec("workstreams-change", changeId).pullRequests.length === 0, opened.out);
  const fixed = ana("change", "fix", "51", "--deliverable", delId, "--words", "say it plainly", "--impact", "ADDITIVE", "--repo", "spn-x");
  ok("[MKT.SCRIPTS.762] green: a fix change writes one order with the committing steps", fixed.code === 0 && existsSync(join(records, "workstreams-order", "51-O1.json"))
    && JSON.parse(readFileSync(join(records, "workstreams-order", "51-O1.json"), "utf8")).steps.map((s) => s.kind).join() === "WRITE,REVIEW,TEST,LAND", fixed.out);

  const fixId = idOf(fixed.out, "fix change");

  // The orders of a change that is not a fix, and an approved line as a step of one (RULE.DEVEX.WORKSPACE.811).
  const second = ana("order", "add", changeId, "--repo", "spn-y", "--title", "The index", "--after", "51-O1");
  const o2 = () => rec("workstreams-order", "51-O2");
  ok("[MKT.SCRIPTS.757] green: order add makes an order of an open change, for one repository, with the committing steps", second.code === 0 && o2().changeId === changeId && o2().repo === "spn-y"
    && o2().dependsOn.join() === "51-O1" && o2().steps.map((s) => s.kind).join() === "PROVE,WRITE,REVIEW,TEST,LAND", second.out);
  ok("[MKT.SCRIPTS.757] red: an order names its repository, a change the dataset holds and orders of its workstream", [ana("order", "add", changeId), ana("order", "add", "99", "--repo", "spn-y"), ana("order", "add", changeId, "--repo", "spn-y", "--after", "51-O9")].every((one) => one.code !== 0)
    && !existsSync(join(records, "workstreams-order", "51-O3.json")));
  const picked = /Q(\d+)/.exec(ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "Index store", "--words", "Where does the index live?").out)?.[1];
  ok("[RULE.DEVEX.WORKSPACE.792] red: a question in words alone takes no --choice, and stays open", ana("decision", "answer", picked, "--words", "keep it beside the records", "--choice", "A").code !== 0 && rec("workstreams-decision", picked).status === "OPEN");
  {
    const template = JSON.parse(ana("decision", "raise", "51", "--template").out);
    const whole = { title: "Index store", what: "Where does the index live?", why: "A reader waits on it.", viewsLead: "Two roles were asked what breaks first.",
      views: [{ lens: "server-dev", text: "One store is one thing to run." }, { lens: "INFRA", text: "A second store is a second bill." }],
      options: [{ key: "A", does: "Beside the records", costs: "A larger database", leaveIt: true, code: "store: 'db'" }, { key: "B", title: "Its own engine", does: "An engine of its own holds it.", costs: "One more service" }],
      recommended: { key: "A", reason: "it is enough for now", scope: "CORE" }, preview: { today: "store: null", reason: "only the store differs" } };
    ok("[RULE.DEVEX.WORKSPACE.792] green: --template on a workstream of records prints the record's card, every part", ["title", "what", "why", "viewsLead", "views", "options", "recommended", "preview"].every((part) => part in template) && !("signs" in template));
    const bare = ana("decision", "raise", "51", "--kind", "QUESTION", "--file", file("bare.json", JSON.stringify({ title: "Bare", what: "Which?", options: [{ key: "A", does: "x" }], views: [{ lens: "nobody", text: "y" }] })));
    ok("[RULE.DEVEX.WORKSPACE.792] red: a card with parts missing is refused once, naming them all", bare.code !== 0 && ["`why`", "two `options`", "`costs`", "`recommended`", "lens", "`viewsLead`"].every((part) => bare.out.includes(part)), bare.out);
    const raised = ana("decision", "raise", "51", "--kind", "QUESTION", "--file", file("card.json", JSON.stringify(whole)));
    const id = /Q(\d+)/.exec(raised.out)?.[1];
    const held = rec("workstreams-decision", id);
    ok("[RULE.DEVEX.WORKSPACE.792] green: the card is written whole on the decision, its words the question", raised.code === 0 && held.words === whole.what && held.card.why === whole.why && held.card.viewsLead === whole.viewsLead
      && held.card.views[0].lens === "SERVER_DEV" && held.card.options[0].title === "Beside the records" && held.card.options[0].isLeaveIt === true && held.card.options[1].code === null && held.card.preview.today === "store: null", JSON.stringify(held));
    ok("[RULE.DEVEX.WORKSPACE.792] green: and printed, with its views, options, costs and recommendation", ["Two roles were asked", "SERVER_DEV: One store", "B · Its own engine", "Costs: One more service", "Recommended: A"].every((part) => raised.out.includes(part)), raised.out);
    const wrong = ana("decision", "answer", id, "--words", "the third", "--choice", "C");
    ok("[RULE.DEVEX.WORKSPACE.792] red: a --choice that is none of its options is refused, naming them", wrong.code !== 0 && /A, B/.test(wrong.out) && rec("workstreams-decision", id).status === "OPEN", wrong.out);
    ok("[MKT.SCRIPTS.762] red: a page of another workstream, or none, is not where an answer is written", ana("decision", "answer", id, "--words", "beside", "--choice", "A", "--written-in", "999").code !== 0 && rec("workstreams-decision", id).status === "OPEN");
    ok("[MKT.SCRIPTS.762] green: the option a person chose is written on its decision by its key, with the pages the answer is written into", ana("decision", "answer", id, "--words", "keep it beside the records", "--choice", "A", "--written-in", `51,${pageId}`).code === 0
      && rec("workstreams-decision", id).choice === "A" && rec("workstreams-decision", id).writtenInIds.join() === `51,${pageId}`, JSON.stringify(rec("workstreams-decision", id)));
    const later = ana("decision", "land", decId, "--in", "51");
    ok("[MKT.SCRIPTS.762] green: a page written after the answer is named by `decision land --in`, once", later.code === 0 && ana("decision", "land", decId, "--in", "51").code === 0 && rec("workstreams-decision", decId).writtenInIds.join() === "51", later.out);
    ok("[MKT.SCRIPTS.762] red: an open decision is written into no page", ana("decision", "land", picked, "--in", "51").code !== 0);
    const choice = ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "Where it runs", "--words", "Do we run it here or in the cloud?");
    ok("[RULE.DEVEX.WORKSPACE.792] green: a question whose words offer a choice and hold no options is raised, and told so", choice.code === 0 && /no options/.test(choice.out) && !/no options/.test(ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "Size", "--words", "How large is it today?").out), choice.out);
    ok("[RULE.DEVEX.WORKSPACE.792] green: a record in words alone names no card member, which an older Support refuses", !("card" in rec("workstreams-decision", picked)) && !("writtenInIds" in rec("workstreams-decision", picked)));
    const s1 = /S(\d+)/.exec(ana("decision", "raise", "51", "--kind", "SUGGESTION", "--title", "Fill from a file", "--words", "Read the index from a file.").out)?.[1];
    const s2 = /S(\d+)/.exec(ana("decision", "raise", "51", "--kind", "SUGGESTION", "--title", "Exact variants", "--words", "Match one variant.").out)?.[1];
    const none = ana("decision", "state", "set", `S${s1}`, "parked", "--words", "until a shop asks");
    ok("[RULE.DEVEX.WORKSPACE.792] green: a suggestion parked with no deliverable is parked, and told Deferred lists it under Other", none.code === 0 && /Other/.test(none.out) && rec("workstreams-decision", s1).status === "PARKED", none.out);
    const named = ana("decision", "state", "set", `S${s2}`, "parked", "--words", "until a shop asks", "--deliverable", delId);
    ok("[RULE.DEVEX.WORKSPACE.792] green: one parked with its deliverable holds it", named.code === 0 && !/Other/.test(named.out) && rec("workstreams-decision", s2).deliverableIds.join() === delId, named.out);
    ok("[RULE.DEVEX.WORKSPACE.792] red: --deliverable is taken only with parked", ana("decision", "state", "set", s2, "dropped", "--words", "x", "--deliverable", delId).code !== 0);
  }
  const unwanted = idOf(ana("change", "add", "51", "--reach", "EVERYONE", "--words", "a nightly rebuild", "--impact", "ADDITIVE").out, "change");
  const droppedChange = ana("change", "drop", unwanted, "--reason", "the index builds on each write");
  ok("[MKT.SCRIPTS.762] green: a change says who it is for, and a dropped one is DROPPED with its reason", droppedChange.code === 0 && rec("workstreams-change", unwanted).reach === "EVERYONE"
    && rec("workstreams-change", unwanted).status === "DROPPED" && rec("workstreams-change", unwanted).reason === "the index builds on each write", droppedChange.out);
  const lined = ana("order", "step", "add", "51-O2", "--words", "one index for each record type", "--decision", decId);
  ok("[RULE.DEVEX.WORKSPACE.811] green: an approved line is a step of the order, with its words and its decision, before the review", lined.code === 0 && o2().steps[2].text === "one index for each record type" && o2().steps[2].decisionId === decId
    && o2().steps[1].kind === "WRITE" && o2().steps[1].status === "TODO" && o2().steps[3].kind === "REVIEW", lined.out);
  ok("[RULE.DEVEX.WORKSPACE.811] red: the same line twice, a line of an OPEN decision, and a line with no decision are refused", [[decId, "one index for each record type"], [open, "x"], ["", "x"]]
    .every(([id, said]) => ana("order", "step", "add", "51-O2", "--words", said, "--decision", id).code !== 0) && o2().steps.length === 6);
  ok("[RULE.DEVEX.WORKSPACE.811] red: a REVIEW step is no approved line", ana("order", "step", "add", "51-O2", "--words", "x", "--decision", decId, "--kind", "REVIEW").code !== 0);
  const early = ana("order", "claim", "51-O2");
  ok("[RULE.DEVEX.WORKSPACE.814] red: an order is not claimed before the one it comes after has landed", early.code !== 0 && /51-O1/.test(early.out) && o2().runner === null, early.out);
  const freed = ana("order", "after", "51-O2", "--on", "none", "--words", "the index does not wait");
  const unchecked = ana("order", "claim", "51-O2");
  ok("[RULE.DEVEX.FUNCTION.149] red: the change's first order is not claimed while its thinking is unchecked", unchecked.code !== 0 && /thinking is unchecked/.test(unchecked.out) && o2().runner === null, unchecked.out);
  const checked = ana("order", "step", "done", "51-O2", "1", "--proof", "six questions, by ana", "--found", "nothing changed the plan");
  ok("[RULE.DEVEX.WORKSPACE.814] green: an order freed from the one before it, its thinking checked, is claimed", freed.code === 0 && checked.code === 0 && ana("order", "claim", "51-O2").code === 0, checked.out);
  ok("[RULE.DEVEX.WORKSPACE.811] red: a held order takes a line from its claimant only", bo("order", "step", "add", "51-O2", "--words", "y", "--decision", decId).code !== 0);
  for (const n of [2, 3]) ana("order", "step", "done", "51-O2", String(n), "--proof", "wrote and read it", "--found", "nothing wrong");
  bo("order", "step", "done", "51-O2", "4", "--proof", "read the branch", "--found", "nothing found", "--lens", "qa", "--no-files");
  const late = ana("order", "step", "add", "51-O2", "--words", "late", "--decision", decId);
  ok("[RULE.DEVEX.WORKSPACE.811] red: a reviewed order takes no new line, since its review did not read it", late.code !== 0 && /reviewed/.test(late.out), late.out);

  const sampled = ana("sample", "add", delId, "--group", "screens", "--title", "Search results", "--site-type", "surface", "--page-type", "screen", "--decision", decId, "--file", file("sample.md", "The page.\n"));
  const sampleId = idOf(sampled.out, "sample");
  ok("[MKT.SCRIPTS.760] green: sample add writes a DRAFT sample under its deliverable, its body by reference", sampled.code === 0 && rec("workstreams-sample", sampleId).deliverableId === delId && rec("workstreams-sample", sampleId).status === "DRAFT"
    && rec("workstreams-sample", sampleId).body === "file:body.md" && rec("workstreams-sample", sampleId).order === 1, sampled.out);
  ok("[MKT.SCRIPTS.760] red: a sample names its set, its title and the page it is drawn as", ana("sample", "add", delId, "--group", "screens", "--title", "x").code !== 0 && ana("sample", "add", "99", "--group", "g", "--title", "x", "--site-type", "SURFACE", "--page-type", "SCREEN").code !== 0);
  ok("[MKT.SCRIPTS.760] red: a sample is DECIDED only on ANSWERED decisions, and LANDED only with where", ana("sample", "write", sampleId, "--status", "DECIDED", "--decision", open).code !== 0 && ana("sample", "write", sampleId, "--status", "LANDED").code !== 0);
  ok("[MKT.SCRIPTS.760] green: a sample lands where the real thing stands, and show lists it", ana("sample", "write", sampleId, "--status", "LANDED", "--landed-in", "spn-x:src/search.tsx").code === 0
    && /Search results · SURFACE SCREEN · LANDED · spn-x:src\/search.tsx/.test(ana("sample", "show", delId).out));
  ok("[MKT.SCRIPTS.762] red: a change, a fix and a release name a workstream the dataset holds, never an old-shape folder",
    [ana("change", "open", "042-old", "--reach", "PRODUCT", "--words", "w", "--impact", "ADDITIVE", "--decision", decId), ana("change", "fix", "042-old", "--deliverable", delId, "--words", "w", "--impact", "ADDITIVE"), ana("release", "plan", "042-old", "--change", changeId)]
      .every((one) => one.code !== 0 && /old shape/.test(one.out)));
  const repo = branchRepo(root, "spn-x", "fix/051-x");
  const head = repo.commit(["src/search.ts"]);
  const merge = repo.merge(`merge\n\nChange: ${fixId}\nOrder: 51-O1`);
  const done = (n, ...more) => ana("order", "step", "done", "51-O1", String(n), "--proof", "wrote and read it", "--found", "nothing wrong", ...more);
  ana("order", "claim", "51-O1");
  done(1); done(2, "--by", "spn-change-reviewer", "--lens", "qa", "--found", "nothing found", "--branch", "fix/051-x", "--base", repo.base, "--head", head);
  const midway = done(4, "--merge", merge);
  ok("[MKT.SCRIPTS.757] red: a change is not LANDED while a step of its order is open", midway.code === 0 && rec("workstreams-order", "51-O1").status === "RUNNING" && rec("workstreams-change", fixId).status === "RUNNING", midway.out);
  const last = done(3);
  ok("[MKT.SCRIPTS.757] green: the last step lands the order and its change with it", last.code === 0 && rec("workstreams-order", "51-O1").status === "LANDED" && rec("workstreams-change", fixId).status === "LANDED", last.out);

  const planned = ana("release", "plan", "51", "--change", changeId);
  const relId = /release (\d+)/.exec(planned.out)?.[1];
  ok("[MKT.SCRIPTS.763] green: a release is planned with its number", planned.code === 0 && /number 1/.test(planned.out), planned.out);
  ok("[MKT.SCRIPTS.763] red: only the owner approves", bo("release", "approve", relId, "--proof", `${changeId}=3/5`).code !== 0);
  ok("[MKT.SCRIPTS.763] red: a release not approved does not ship", ana("release", "ship", relId, "--version", "spn-x=1.0.0").code !== 0);
  const unproved = ana("release", "approve", relId);
  ok("[MKT.SCRIPTS.763] red: a release waits for you with each change's proof", unproved.code !== 0 && /--proof/.test(unproved.out), unproved.out);
  const gap = /Q(\d+)/.exec(ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "Index size", "--words", "How large may the index grow?", "--deliverable", delId).out)?.[1];
  const audited = ana("release", "approve", relId, "--proof", `${changeId}=3/5`);
  ok("[MKT.SCRIPTS.763] red: the audit refuses the approval while a decision on a deliverable the release builds is OPEN", audited.code !== 0 && /audit/.test(audited.out) && audited.out.includes(`Q${gap}`), audited.out);
  ok("[MKT.SCRIPTS.763] green: a decision dropped by its decider's word clears the audit", ana("decision", "drop", gap, "--words", "not for this release").code === 0);
  ok("[MKT.SCRIPTS.763] green: the owner approves, and the change carries its proof", ana("release", "approve", relId, "--proof", `${changeId}=3/5`, "--pr", "spn-x=https://example.test/pr/1").code === 0
    && rec("workstreams-change", changeId).proof.passed === 3 && rec("workstreams-release", relId).pullRequests[0].repo === "spn-x");
  const unlanded = ana("release", "ship", relId, "--version", "spn-x=1.0.0");
  ok("[MKT.SCRIPTS.763] red: a release with a change not LANDED does not ship", unlanded.code !== 0 && /not LANDED/.test(unlanded.out), unlanded.out);
  const changeFile = join(records, "workstreams-change", `${changeId}.json`);
  writeFileSync(changeFile, JSON.stringify({ ...JSON.parse(readFileSync(changeFile, "utf8")), status: "LANDED" }));
  // `ship` runs `spnutils` in chain order (RULE.DEVEX.WORKSPACE.794): a stub on the path records what it was asked, in the repository's own folder, and hands a record write to the stand-in.
  const bin = join(root, "bin"); mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "spnutils"), `#!/bin/sh\nif [ "$1" = data ]; then exec "${join(STAND_IN_BIN, "spnutils")}" "$@"; fi\necho "$(basename "$PWD") $*" >> "${join(root, "spnutils.log")}"\n`, { mode: 0o755 });
  mkdirSync(join(root, "spn-x"), { recursive: true });
  const dry = ana("release", "ship", relId, "--version", "spn-x=1.0.0", "--dry-run");
  ok("[MKT.SCRIPTS.808] green: --dry-run names the spnutils commands in chain order and writes nothing", dry.code === 0 && dry.out.includes("would run · (in spn-x) spnutils apps version bump 1.0.0") && !existsSync(join(root, "spnutils.log")), dry.out);
  const shipped = as("ana", { PATH: `${bin}:${process.env.PATH}` })("release", "ship", relId, "--version", "spn-x=1.0.0", "--package", "acme-bucket=1.2.0");
  ok("[MKT.SCRIPTS.763] green: the estate packages a release shipped are written on it", JSON.stringify(rec("workstreams-release", relId).packages) === JSON.stringify([{ package: "acme-bucket", version: "1.2.0" }]), shipped.out);
  ok("[MKT.SCRIPTS.808] green: ship ran spnutils in the repository, bump then release", existsSync(join(root, "spnutils.log")) && readFileSync(join(root, "spnutils.log"), "utf8").trim().split("\n").join(" | ").startsWith("spn-x apps version bump 1.0.0 | spn-x apps release"), shipped.out);
  ok("[MKT.SCRIPTS.763] green: a landed, approved release ships, stamping its change SHIPPED on it with the release's pull requests of its orders' repositories", shipped.code === 0
    && rec("workstreams-release", relId).status === "SHIPPED" && rec("workstreams-change", changeId).status === "SHIPPED" && rec("workstreams-change", changeId).releaseId === relId, shipped.out);

  // facts and corrections of a record workstream (the book's read-and-record and correction runbooks name `fact add` and `correction add`)
  const ghost = ana("fact", "add", "51", "--source", "nowhere/a.md:1", "--fact", "x");
  ok("[MKT.SCRIPTS.779] red: a fact whose source repository is no checkout is refused", ghost.code !== 0 && /no checkout/.test(ghost.out), ghost.out);
  execFileSync("git", ["-C", join(root, "devex"), "init", "-q"]);
  execFileSync("git", ["-C", join(root, "devex"), "-c", "user.email=a@b.c", "-c", "user.name=a", "commit", "-q", "--allow-empty", "-m", "i"]);
  // The devex repository of a real workspace holds its files committed; the stand-in's own call log is no file of it.
  writeFileSync(join(root, "devex", ".git", "info", "exclude"), "spnutils-calls.jsonl\n");
  execFileSync("git", ["-C", join(root, "devex"), "add", "."]);
  execFileSync("git", ["-C", join(root, "devex"), "-c", "user.email=a@b.c", "-c", "user.name=a", "commit", "-q", "-m", "the records so far"]);
  const fact = ana("fact", "add", "51", "--source", "devex/a.md:1", "--fact", "the sky is blue", "--used-by", decId);
  const factLines = () => readFileSync(join(records, "workstreams-fact", "51.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
  const factRecord = fact.code === 0 ? factLines()[0] : null;
  ok("[MKT.SCRIPTS.779] green: fact add appends a line of the workstream's part, pinned to the source's commit, its id a digit string", fact.code === 0 && /^[0-9a-f]{8}$/.test(factRecord?.commit ?? "") && factRecord.id === "1"
    && readFileSync(join(records, "workstreams-fact", "files.jsonl"), "utf8").includes("51.jsonl"), fact.out);
  const delFact = ana("fact", "add", "51", "--source", "devex/a.md:2", "--fact", "about a deliverable", "--deliverable", delId);
  ok("[MKT.SCRIPTS.779] green: a fact about one deliverable names it as `deliverableId`, and its id counts on", delFact.code === 0 && factLines()[1].deliverableId === delId && factLines()[1].id === "2", delFact.out);
  ok("[MKT.SCRIPTS.779] red: a fact names one deliverable, never two", ana("fact", "add", "51", "--source", "devex/a.md:3", "--fact", "x", "--deliverable", `${delId},${delId}`).code !== 0);
  ok("[MKT.SCRIPTS.779] red: a fact on a workstream the dataset lacks is refused", ana("fact", "add", "99", "--source", "devex/a.md", "--fact", "x").code !== 0);
  const corr = ana("correction", "add", "51", "--said", "keep it plain", "--answered-by", "book", "--ref", "a.md:1", "--work", "doc-page", "--decision", decId, "--scope", "NONE", "--owner", "spn-x", "--reason", "only its app");
  ok("[MKT.SCRIPTS.779] green: correction add writes a line of the workstream's corrections part", corr.code === 0 && existsSync(join(records, "workstreams-correction", "51.jsonl")), corr.out);
  ok("[MKT.SCRIPTS.779] green: a pre-release holds its own version's fields, and is below the next", supportAtLeast(30, 0, 1) && !supportAtLeast(30, 0, 1, "30.0.0") && !supportAtLeast(30, 0, 1, "30.0.0-dev.2") && supportAtLeast(30, 0, 1, "30.0.1-dev.1") && supportAtLeast(30, 0, 1, "30.0.1") && supportAtLeast(30, 0, 1, "30.1.0"));
  const rootPackage = JSON.parse(readFileSync(new URL("../../../../../../../package.json", import.meta.url), "utf8"));
  const rootPin = rootPackage.dependencies?.["@saasplane/support-ts"] ?? rootPackage.devDependencies?.["@saasplane/support-ts"] ?? "";
  // A `file:` pin is a local build in the working tree only: it is newer than the committed pin and is never committed, so it holds every field the pin does.
  ok("[MKT.SCRIPTS.779] green: the plugin's pin is the root package.json's", rootPin === SUPPORT_PIN || rootPin.startsWith("file:"), rootPin);
}
console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
