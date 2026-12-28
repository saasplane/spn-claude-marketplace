// `workstream migrate` — an arc-shaped workstream into the workstreams dataset: --plan changes nothing, the run writes records, a second run changes nothing, no card or row is dropped.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";
import { idOfFolder } from "../../../../../src/scripts/lib/workstream-migrate.ts";

let failed = 0;
const ok = (label, condition, detail = "") => { if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };
const json = (value) => JSON.stringify(value);
const lines = (rows) => `${rows.map(json).join("\n")}\n`;

const row = (id, status, entries = []) => ({ id, title: `row ${id}`, kind: "CHANGE", status, repo: "spn-x", work: "CODE", entries, commits: status === "READY" ? { "spn-x": ["abcdef1234"] } : {} });
const WS = ".spndevex/workstreams/open/052-probe";
const files = {
  "devex/sprepo.json": json({ type: "DEVEX" }),
  [`${WS}/approach.html`]: "<h1>052 - Probe</h1>",
  [`${WS}/arcs/N001/state.json`]: json({ schemaVersion: 2, type: "BUILD", number: 1, subject: "one", title: "One", goal: "Do one", status: "DECIDED", repos: ["spn-x"],
    rows: [row("1", "READY", ["E1", "E2", "E9"]), row("2", "READY"), row("3", "WAITING")] }),
  [`${WS}/arcs/N001/sheet.json`]: json({ entries: [{ id: "E1", op: "create", file: "spn-x:a.ts", what: "adds a" }, { id: "E2", op: "drop", file: "spn-x:b.ts", what: "drops b" }] }),
  [`${WS}/arcs/N001/facts.jsonl`]: lines([{ v: 1, id: "f1", fact: "a fact", source: "spn-x/a.ts", commit: "abc", readAt: "2026-12-01T10:00+05:30", usedBy: [] }]),
  [`${WS}/arcs/follow-ups/state.json`]: json({ type: "FOLLOW_UPS", status: "DECIDED", rows: [{ id: "1", title: "later", kind: "CHANGE", status: "WAITING", repo: "spn-x", work: "DOCS", entries: [] }] }),
  [`${WS}/questions.jsonl`]: lines([{ v: 1, id: "q1", arcType: "BUILD", arc: 1, title: "Which?", status: "ANSWERED", raised: "2026-12-01T10:00+05:30", card: { why: "because" }, answer: "A" }, { v: 1, id: "q2", arcType: "BUILD", arc: 1, title: "Withdrawn?", status: "WITHDRAWN", raised: "2026-12-02T10:00+05:30", card: {} }]),
  [`${WS}/suggestions.jsonl`]: lines([{ v: 1, id: "s1", title: "An idea", status: "PARKED", words: "later", arc: "follow-ups" }]),
  [`${WS}/value.json`]: json({ stream: "LEVERAGE", products: ["support"], bets: [], why: "so it is easy", arcs: {} }),
};

console.log("\n=== the folder name is the dataset id");
ok("[MKT.SCRIPTS.782] green: 042-restructure is 42-restructure", idOfFolder("042-restructure") === "42-restructure" && idOfFolder("probe") === null);

console.log("\n=== --plan prints every move and writes nothing; the run writes the records; a second run changes nothing");
{
  const root = workspace("migrate-cli", files);
  const dataset = join(root, "devex", "data", "datasets", "saasplane-workstreams");
  const records = join(dataset, "records");
  mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
  const gitconfig = join(root, "gitconfig-ana"); writeFileSync(gitconfig, "[user]\n\temail = ana@example.com\n");
  const ana = (...args) => cli(root, ["workstream", "migrate", ...args], { GIT_CONFIG_GLOBAL: gitconfig });
  const held = () => readdirSync(dataset, { recursive: true }).sort().join("\n");
  const plan = ana("052-probe", "--plan");
  ok("[MKT.SCRIPTS.782] green: the plan names a change, orders, decisions and what is not moved", plan.code === 0 && /change 52-probe-C1/.test(plan.out) && /order 52-probe-C1-O1/.test(plan.out) && /decision 52-probe-q1/.test(plan.out) && /not moved/.test(plan.out), plan.out);
  ok("[MKT.SCRIPTS.782] green: the plan writes nothing", held() === "records\nrecords/workstreams-workstream", held());
  const run = ana("052-probe");
  ok("[MKT.SCRIPTS.783] green: the run exits 0", run.code === 0, run.out);
  const read = (type, id) => JSON.parse(readFileSync(join(records, `workstreams-${type}`, `${id}.json`), "utf8"));
  ok("[MKT.SCRIPTS.783] green: the workstream is a DOMAINS record with its Overview under six headings", read("workstream", "52-probe").shape === "DOMAINS" && /## Risks/.test(readFileSync(join(records, "workstreams-workstream", "52-probe", "overview.md"), "utf8")));
  ok("[MKT.SCRIPTS.783] green: a READY row is an order with its sheet entries as patch entries (drop is REMOVE) and its commit in the ledger; the entry the sheet lacks is named",
    read("order", "52-probe-C1-O1").patch.map((e) => e.operation).join() === "ADD,REMOVE" && read("order", "52-probe-C1-O1").ledger.length === 1 && /1 sheet entry/.test(run.out), run.out);
  ok("[MKT.SCRIPTS.783] green: a WAITING row and a follow-ups row become PARKED decisions and no order", read("decision", "52-probe-N001-park3").status === "PARKED" && read("decision", "52-probe-follow-ups-park1").status === "PARKED" && !existsSync(join(records, "workstreams-order", "52-probe-C1-O3.json")));
  ok("[MKT.SCRIPTS.783] green: questions and suggestions become decisions with their status and number", read("decision", "52-probe-q1").status === "DECIDED" && read("decision", "52-probe-q1").number === 1 && read("decision", "52-probe-q2").status === "DROPPED" && read("decision", "52-probe-s1").status === "PARKED");
  ok("[MKT.SCRIPTS.783] green: the change carries its decided questions and the approach page is kept as an asset", read("change", "52-probe-C1").decisionIds.join() === "52-probe-q1" && existsSync(join(dataset, "assets", "52-probe", "approach.html")));
  const facts = readFileSync(join(records, "workstreams-fact", "52-probe.jsonl"), "utf8");
  ok("[MKT.SCRIPTS.783] green: the fact line is kept for the workstream under a new id", /"workstreamId":"52-probe"/.test(facts) && !/"id":"f1"/.test(facts) && /"id":"F\d{8}-ana-1"/.test(facts), facts);
  const before = held();
  const again = ana("052-probe"), againPlan = ana("052-probe", "--plan");
  ok("[MKT.SCRIPTS.784] green: a second run and a second plan say no change and write nothing", /no change/.test(again.out) && /no change/.test(againPlan.out) && held() === before, again.out);
  ok("[MKT.SCRIPTS.784] green: a workstream the dataset holds is no change, by number too", /no change/.test(ana("52").out));
  ok("[MKT.SCRIPTS.784] red: a name that is neither a folder nor a record is refused", ana("099-none").code !== 0);
}

process.exit(failed ? 1 : 0);
