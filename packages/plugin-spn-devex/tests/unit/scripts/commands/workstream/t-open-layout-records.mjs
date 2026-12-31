// `workstream open` and `workstream layout` on a DOMAINS workstream — the record, its value, and the layout kept beside it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli, writeCatalogue } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("open-records", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
writeCatalogue(root, [{ code: "PLT.MODULES" }]);
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
writeFileSync(join(records, "workstreams-workstream", "51.json"), JSON.stringify({ id: "51", number: 51, subject: "old", owner: "ana" }));
const git = join(root, "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
const env = { GIT_CONFIG_GLOBAL: git };
const block = join(root, "block.json");
writeFileSync(block, JSON.stringify({ subject: "layout-model", goal: "One layout", whyNow: "the doors differ", reaches: "Surface", seeFirst: "the layout in a page", limits: "no new units" }));
const open = (...args) => cli(root, ["workstream", "open", "--file", block, "--note", "go", ...args], env);
const rec = (id) => join(records, "workstreams-workstream", `${id}.json`);

console.log("\n=== open writes the workstream, its Overview and its Measures through the dataset command");
let r = open();
ok("[MKT.SCRIPTS.768] red: neither --kpis nor --no-kpi is refused", r.code !== 0 && !existsSync(rec("52")), r.out);
r = open("--kpis", "PLT.MODULES", "--no-kpi", "x", "--how", "PLT.MODULES=A so B");
ok("[MKT.SCRIPTS.768] red: both are refused", r.code !== 0 && !existsSync(rec("52")), r.out);
r = open("--kpis", "PLT.MODULES");
ok("[MKT.SCRIPTS.768] red: a KPI with no --how is refused and leaves no record", r.code !== 0 && !existsSync(rec("52")), r.out);
r = open("--no-kpi", "internal", "--domains", "PRODUCT");
ok("[MKT.SCRIPTS.768] red: a workstream names no domains: its pages do", r.code !== 0 && !existsSync(rec("52")), r.out);
r = open("--no-kpi", "internal", "--shape", "ARCS");
ok("[MKT.SCRIPTS.768] red: a workstream of the old shape is not opened beside the dataset", r.code !== 0 && /old shape/.test(r.out) && !existsSync(join(root, ".spndevex", "workstreams", "open")), r.out);
r = open("--kpis", "PLT.MODULES", "--how", "PLT.MODULES=A so B", "--done-when", "the page reads", "--products", "atelier");
const one = existsSync(rec("52")) ? JSON.parse(readFileSync(rec("52"), "utf8")) : {};
const overview = (() => { try { return JSON.parse(readFileSync(join(records, "workstreams-overview", "52.json"), "utf8")); } catch { return {}; } })();
ok("[MKT.SCRIPTS.768] green: the next number as a digit id, the subject, the owner and the status", r.code === 0 && one.id === "52" && one.number === 52 && one.subject === "layout-model" && one.owner === "ana" && one.status === "OPEN" && !("shape" in one) && !("domains" in one), r.out);
ok("[MKT.SCRIPTS.768] green: its Overview holds the goal and Done when, and its Measure the KPI", overview.goal === "One layout" && overview.doneWhen === "the page reads" && existsSync(join(records, "workstreams-measure", "1.json")), r.out);

ok("[MKT.SCRIPTS.768] green: the products it is for stand on its record", one.productIds?.join() === "atelier", r.out);
const attributes = readFileSync(join(root, "devex", ".gitattributes"), "utf8");
ok("[MKT.SCRIPTS.768] green: the devex repository merges event logs by union, each line once", /records\/\*\*\/events\.jsonl merge=union/.test(attributes) && attributes.split("events.jsonl merge=union").length === 2, attributes);

console.log("\n=== layout is kept beside the record");
const dir = join(records, "workstreams-workstream", "52");
r = cli(root, ["workstream", "layout", "write", "52", "--known", "1.1=customers outside the company"], env);
ok("[MKT.SCRIPTS.769] layout write keeps layout.json beside the record and prints page add lines", r.code === 0 && existsSync(join(dir, "layout.json")) && /workstream page add 52 --domain INFRA --title "Organization estate"/.test(r.out), r.out);
r = cli(root, ["workstream", "layout", "answer", "52", "1.2", "--said", "retail"], env);
const held = JSON.parse(readFileSync(join(dir, "layout.json"), "utf8"));
ok("[MKT.SCRIPTS.769] an answer is a decision the section cites, and an event line is kept", r.code === 0 && held.sections.find((s) => s.id === "1.2").state === "PROPOSED" && /layout answered/.test(readFileSync(join(dir, "events.jsonl"), "utf8")), r.out);
r = cli(root, ["workstream", "layout", "check", "52"], env);
ok("[MKT.SCRIPTS.769] check refuses while a section is Pending", r.code !== 0 && /Pending/.test(r.out), r.out);

console.log("\n=== a layout write leaves the devex repository clean, so the next workstream opens");
const devex = join(root, "devex");
const inDevex = (...args) => execFileSync("git", ["-C", devex, "-c", "user.name=ana", "-c", "user.email=ana@example.com", ...args], { encoding: "utf8", env: { ...process.env, ...env } }).trim();
inDevex("init", "--quiet", "--initial-branch=develop");
inDevex("add", "--all");
inDevex("commit", "--quiet", "--no-gpg-sign", "-m", "the records so far");
const sharing = { ...env, SPN_DEVEX_NO_SHARE: "" };
for (const [what, ...args] of [
  ["answer", "answer", "52", "1.3", "--said", "one region"],
  ["decide", "decide", "52", "1.1,1.2,1.3"],
  ["change", "change", "52", "D001", "--said", "customers and partners"],
  ["drop", "drop", "52", held.sections.at(-1).id, "--words", "not for us"],
]) {
  r = cli(root, ["workstream", "layout", ...args], sharing);
  ok(`[MKT.SCRIPTS.769] layout ${what} commits its layout and event`, r.code === 0 && inDevex("status", "--porcelain") === "" && inDevex("log", "-1", "--format=%s").startsWith("records(52): workstream layout"), `${r.out}\n${inDevex("status", "--porcelain")}`);
}
const heads = inDevex("rev-parse", "HEAD");
r = cli(root, ["workstream", "layout", "show", "52"], sharing);
ok("[MKT.SCRIPTS.769] layout show writes and commits nothing", r.code === 0 && inDevex("rev-parse", "HEAD") === heads && inDevex("status", "--porcelain") === "", r.out);

console.log("\n=== another organization's dataset, just made");
const theirs = workspace("open-records-abc", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }), "devex/data/datasets/abc-workstreams/dataset.json": JSON.stringify({ code: "abc-workstreams", name: "ABC workstreams", version: "1.0.0", description: null, referenceDate: null, owner: null, isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }), "devex/data/datasets/abc-workstreams/definitions.json": "[]", "devex/data/datasets/abc-workstreams/assets.json": "[]" });
writeCatalogue(theirs, [{ code: "PLT.MODULES" }]);
r = cli(theirs, ["workstream", "open", "--file", block, "--note", "go", "--no-kpi", "day zero"], env);
ok("[MKT.SCRIPTS.814] a workspace whose dataset is its own organization's, with no record yet, opens a record and no old folder", !existsSync(join(theirs, ".spndevex", "workstreams", "open")) && /spnutils|abc-workstreams|opened in open/.test(r.out) && r.code === 0, r.out);

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
