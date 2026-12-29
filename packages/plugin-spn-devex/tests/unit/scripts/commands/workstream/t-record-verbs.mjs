// The verbs of a DOMAINS workstream that name their own outcome: `decision park|drop|supersede|batch`, `order hold` and `worktree sweep`, each run through the command line.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("record-verbs", { "devex/sprepo.json": JSON.stringify({ type: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
mkdirSync(join(records, "workstreams-order"), { recursive: true });
writeFileSync(join(records, "workstreams-workstream", "51-x.json"), JSON.stringify({ id: "51-x", owner: "ana" }));
const step = (kind) => ({ text: kind, kind, status: "TODO", by: null, at: null, proof: null });
writeFileSync(join(records, "workstreams-order", "51-x-O1.json"), JSON.stringify({ id: "51-x-O1", isActive: true, changeId: "51-x-C1", order: 1, title: "t", repo: "r", runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [step("WRITE"), step("LAND")], ledger: [], brief: null, report: null }));
const mk = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n`); return file; };
const as = (login) => (...args) => cli(root, ["workstream", ...args], { GIT_CONFIG_GLOBAL: mk(login) });
const ana = as("ana"), bo = as("bo");
const idOf = (out) => /\b(D\d{8}-[a-z]+-\d+)/.exec(out)?.[1];
const read = (type, id) => JSON.parse(readFileSync(join(records, `workstreams-${type}`, `${id}.json`), "utf8"));

console.log("\n=== a decision is parked, dropped or superseded with its reason, by its decider");
{
  const one = idOf(ana("decision", "add", "51-x", "--words", "park me").out);
  ok("[MKT.SCRIPTS.761] red: park with no reason is refused and changes nothing", ana("decision", "park", one).code !== 0 && read("decision", one).status === "PROPOSED");
  ok("[MKT.SCRIPTS.761] red: another login cannot park it", bo("decision", "park", one, "--reason", "later").code !== 0 && read("decision", one).status === "PROPOSED");
  ok("[MKT.SCRIPTS.761] green: park records PARKED with the reason and who", ana("decision", "park", one, "--reason", "after the release").code === 0 && read("decision", one).status === "PARKED" && read("decision", one).decided === "after the release" && read("decision", one).by === "ana");
  const two = idOf(ana("decision", "add", "51-x", "--words", "drop me").out);
  ok("[MKT.SCRIPTS.761] red: drop with no reason is refused", ana("decision", "drop", two).code !== 0 && read("decision", two).status === "PROPOSED");
  ok("[MKT.SCRIPTS.761] green: drop records DROPPED with the reason", ana("decision", "drop", two, "--reason", "no longer asked").code === 0 && read("decision", two).status === "DROPPED" && read("decision", two).decided === "no longer asked");
  const old = idOf(ana("decision", "add", "51-x", "--words", "old way").out);
  const next = idOf(ana("decision", "add", "51-x", "--words", "new way").out);
  ok("[MKT.SCRIPTS.761] red: supersede by a decision the dataset lacks is refused", ana("decision", "supersede", old, "--by", "D20990101-ana-9").code !== 0 && read("decision", old).status === "PROPOSED");
  ok("[MKT.SCRIPTS.761] red: another login cannot supersede it", bo("decision", "supersede", old, "--by", next).code !== 0);
  ok("[MKT.SCRIPTS.761] green: supersede drops the old and names it on the new", ana("decision", "supersede", old, "--by", next).code === 0 && read("decision", old).status === "DROPPED" && read("decision", old).isActive === false && read("decision", next).supersedes === old);
}

console.log("\n=== a batch records every direction of a reply as DECIDED, or none");
{
  const file = join(root, "batch.txt");
  writeFileSync(file, "# a reply\nKeep the arcs? | no, records only\nName it Offers? | yes\n");
  const dry = ana("decision", "batch", "51-x", file, "--dry-run");
  ok("[MKT.SCRIPTS.761] green: a dry run counts the lines and writes nothing", dry.code === 0 && /would record 2/.test(dry.out) && !existsSync(join(records, "workstreams-decision", "D20260101-none")), dry.out);
  const before = ana("decision", "add", "51-x", "--words", "marker").out;
  const made = ana("decision", "batch", "51-x", file);
  const ids = [...made.out.matchAll(/\b(D\d{8}-[a-z]+-\d+)/g)].map((one) => one[1]);
  ok("[MKT.SCRIPTS.761] green: a batch writes one DECIDED decision for each line, with the quote and what was decided", made.code === 0 && ids.length === 2 && read("decision", ids[0]).status === "DECIDED" && read("decision", ids[0]).words === "Keep the arcs?" && read("decision", ids[0]).decided === "no, records only" && read("decision", ids[1]).by === "ana", made.out + before);
  writeFileSync(file, "only one part\n");
  const bad = ana("decision", "batch", "51-x", file);
  ok("[MKT.SCRIPTS.761] red: a line with no `quote | decided` refuses the whole batch", bad.code !== 0 && /line 1/.test(bad.out), bad.out);
}

console.log("\n=== an order is held by its claimant, with a reason");
{
  const O = "51-x-O1";
  ok("[MKT.SCRIPTS.756] red: an order nobody claimed cannot be held", ana("order", "hold", O, "--reason", "ask changed").code !== 0 && read("order", O).status === "PLANNED");
  ana("order", "claim", O);
  ok("[MKT.SCRIPTS.756] red: hold with no reason is refused", ana("order", "hold", O).code !== 0 && read("order", O).status === "RUNNING");
  ok("[MKT.SCRIPTS.756] red: another login cannot hold the claimant's order", bo("order", "hold", O, "--reason", "x").code !== 0 && read("order", O).status === "RUNNING");
  const held = ana("order", "hold", O, "--reason", "the ask changed what it builds");
  const events = readFileSync(join(records, "workstreams-order", O, "events.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
  ok("[MKT.SCRIPTS.756] green: hold records HELD, keeps the claim and logs the reason", held.code === 0 && read("order", O).status === "HELD" && read("order", O).runner === "ana" && events.at(-1).what === "hold" && events.at(-1).reason === "the ask changed what it builds", held.out);
}

console.log("\n=== a sweep is refused where the set is another's, and where the workstream is no id");
{
  const set = join(root, ".worktrees", "051-x");
  mkdirSync(set, { recursive: true });
  ana("worktree", "owner", "51-x");
  const other = bo("worktree", "sweep", "51-x");
  ok("[MKT.SCRIPTS.775] red: a login that does not own the set cannot sweep it", other.code !== 0 && /ana's to sweep/.test(other.out), other.out);
  const noId = ana("worktree", "sweep", "search");
  ok("[MKT.SCRIPTS.775] red: a workstream that is no `<number>-<subject>` is refused", noId.code !== 0 && /not `<number>-<subject>`/.test(noId.out), noId.out);
  ok("[MKT.SCRIPTS.775] red: sweep names a workstream", ana("worktree", "sweep").code !== 0);
}
console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
