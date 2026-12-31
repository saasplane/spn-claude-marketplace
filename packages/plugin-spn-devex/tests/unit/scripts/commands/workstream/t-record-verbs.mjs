// The verbs of a DOMAINS workstream that name their own outcome: `decision state set|drop|add --file`, and `order hold`, each run through the command line.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("record-verbs", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
mkdirSync(join(records, "workstreams-order"), { recursive: true });
writeFileSync(join(records, "workstreams-workstream", "51.json"), JSON.stringify({ id: "51", subject: "x", owner: "ana" }));
const step = (kind) => ({ text: kind, kind, status: "TODO", by: null, at: null, proof: null });
writeFileSync(join(records, "workstreams-order", "51-O1.json"), JSON.stringify({ id: "51-O1", isActive: true, changeId: "1", order: 1, title: "t", repo: "r", runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [step("WRITE"), step("LAND")], ledger: [], brief: null, report: null }));
const mk = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n`); return file; };
const as = (login) => (...args) => cli(root, ["workstream", ...args], { GIT_CONFIG_GLOBAL: mk(login) });
const ana = as("ana"), bo = as("bo");
const idOf = (out) => /\bQ(\d+)\b/.exec(out)?.[1];
const events = (type, id) => readFileSync(join(records, `workstreams-${type}`, id, "events.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
const read = (type, id) => JSON.parse(readFileSync(join(records, `workstreams-${type}`, `${id}.json`), "utf8"));

console.log("\n=== a decision is parked, dropped or superseded with its reason, by its decider");
{
  const one = idOf(ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "a card", "--words", "park me").out);
  ok("[MKT.SCRIPTS.761] red: park with no reason is refused and changes nothing", ana("decision", "state", "set", one, "parked").code !== 0 && read("decision", one).status === "OPEN");
  ok("[MKT.SCRIPTS.761] red: another login cannot park it", bo("decision", "state", "set", one, "parked", "--words", "later").code !== 0 && read("decision", one).status === "OPEN");
  ok("[MKT.SCRIPTS.761] green: park records PARKED with the reason and who", ana("decision", "state", "set", one, "parked", "--words", "after the release").code === 0 && read("decision", one).status === "PARKED" && read("decision", one).answer === "after the release" && read("decision", one).decidedAt !== null && events("decision", one).at(-1).by === "ana");
  const two = idOf(ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "a card", "--words", "drop me").out);
  ok("[MKT.SCRIPTS.761] red: drop with no reason is refused", ana("decision", "drop", two).code !== 0 && read("decision", two).status === "OPEN");
  ok("[MKT.SCRIPTS.761] green: drop records DROPPED with the reason", ana("decision", "drop", two, "--words", "no longer asked").code === 0 && read("decision", two).status === "DROPPED" && read("decision", two).answer === "no longer asked");
  const old = idOf(ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "a card", "--words", "old way").out);
  const next = idOf(ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "a card", "--words", "new way").out);
  ok("[MKT.SCRIPTS.761] red: supersede by a decision the dataset lacks is refused", ana("decision", "drop", old, "--words", "replaced", "--by", "999").code !== 0 && read("decision", old).status === "OPEN");
  ok("[MKT.SCRIPTS.761] red: another login cannot supersede it", bo("decision", "drop", old, "--words", "replaced", "--by", next).code !== 0);
  ok("[MKT.SCRIPTS.761] green: supersede drops the old and names it on the new", ana("decision", "drop", old, "--words", "replaced", "--by", next).code === 0 && read("decision", old).status === "DROPPED" && read("decision", old).isActive === false && events("decision", old).at(-1).by === next && events("decision", next).at(-1).old === old);
}

console.log("\n=== a card in the arc shape's words is refused, and a table's rows are not");
{
  const held = () => { try { return readdirSync(join(records, "workstreams-decision")).filter((name) => name.endsWith(".json")).length; } catch { return 0; } };
  const before = held(), refused = ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "Which arc first", "--words", "x");
  ok("[MKT.SCRIPTS.813] red: a card naming an arc is refused, and nothing is written", refused.code !== 0 && held() === before);
  ok("[MKT.SCRIPTS.813] green: a card about a table's rows is raised", ana("decision", "raise", "51", "--kind", "QUESTION", "--title", "Rows behind a figure", "--words", "one row for each reading").code === 0 && held() === before + 1);
}

console.log("\n=== what the developer told is recorded as questions already answered, or none");
{
  const file = join(root, "told.txt");
  writeFileSync(file, "# a reply\nKeep the arcs? | Q1\nName it Offers?\n");
  const made = ana("decision", "add", "51", "--file", file);
  const ids = [...made.out.matchAll(/\bQ(\d+)\b/g)].map((one) => one[1]);
  ok("[MKT.SCRIPTS.804] green: a file writes one ANSWERED question for each line, with the quote and what it binds", made.code === 0 && ids.length === 2 && read("decision", ids[0]).kind === "QUESTION" && read("decision", ids[0]).status === "ANSWERED" && read("decision", ids[0]).words === "Keep the arcs?" && events("decision", ids[0]).at(-1).binds === "Q1" && read("decision", ids[1]).decider === "ana", made.out);
  const one = ana("decision", "add", "51", "--kind", "QUESTION", "--answered", "--words", "records only", "--binds", "Q2");
  ok("[MKT.SCRIPTS.804] green: --answered with --words and --binds records one", one.code === 0 && /already answered/.test(one.out), one.out);
  ok("[MKT.SCRIPTS.804] red: a card to be answered is raised, never added", ana("decision", "add", "51", "--kind", "QUESTION", "--words", "x").code !== 0);
  writeFileSync(file, "| nothing quoted\n");
  const bad = ana("decision", "add", "51", "--file", file);
  ok("[MKT.SCRIPTS.804] red: a line with no quote refuses the whole file", bad.code !== 0 && /line 1/.test(bad.out), bad.out);
}

console.log("\n=== an order is held by its claimant, with a reason");
{
  const O = "51-O1";
  ok("[MKT.SCRIPTS.756] red: an order nobody claimed cannot be held", ana("order", "hold", O, "--reason", "ask changed").code !== 0 && read("order", O).status === "PLANNED");
  ana("order", "claim", O);
  ok("[MKT.SCRIPTS.756] red: hold with no reason is refused", ana("order", "hold", O).code !== 0 && read("order", O).status === "RUNNING");
  ok("[MKT.SCRIPTS.756] red: another login cannot hold the claimant's order", bo("order", "hold", O, "--reason", "x").code !== 0 && read("order", O).status === "RUNNING");
  const held = ana("order", "hold", O, "--reason", "the ask changed what it builds");
  const events = readFileSync(join(records, "workstreams-order", O, "events.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
  ok("[MKT.SCRIPTS.756] green: hold records HELD, keeps the claim and logs the reason", held.code === 0 && read("order", O).status === "HELD" && read("order", O).runner === "ana" && events.at(-1).what === "hold" && events.at(-1).reason === "the ask changed what it builds", held.out);
}

console.log("\n=== the plugin keeps only the owner of a worktree set, and refuses a workstream that is no id");
{
  const set = join(root, ".worktrees", "051-x");
  mkdirSync(set, { recursive: true });
  ok("[MKT.SCRIPTS.775] green: the owner is recorded", ana("worktree", "owner", "51-x").code === 0);
  ok("[MKT.SCRIPTS.775] red: another login cannot take the set", bo("worktree", "owner", "51-x").code !== 0);
  const noId = ana("worktree", "owner", "search");
  ok("[MKT.SCRIPTS.775] red: a workstream that is no `<number>-<subject>` is refused", noId.code !== 0 && /no `<number>-<subject>`/.test(noId.out), noId.out);
  ok("[MKT.SCRIPTS.793] red: the plugin has no sweep", ana("worktree", "sweep", "51-x").code !== 0);
}
console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
