// `workstream open` and `workstream layout` on a DOMAINS workstream — the record, its value, and the layout kept beside it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli, writeCatalogue } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("open-records", { "devex/spn.devex.repo.json": JSON.stringify({ type: "DEVEX" }) });
writeCatalogue(root, [{ code: "PLT.MODULES" }]);
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
writeFileSync(join(records, "workstreams-workstream", "51-old.json"), JSON.stringify({ id: "51-old", number: 51, owner: "ana" }));
const git = join(root, "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
const env = { GIT_CONFIG_GLOBAL: git };
const block = join(root, "block.json");
writeFileSync(block, JSON.stringify({ subject: "layout-model", goal: "One layout", whyNow: "the doors differ", reaches: "Surface", seeFirst: "the layout in a page", limits: "no new units" }));
const open = (...args) => cli(root, ["workstream", "open", "--file", block, "--note", "go", ...args], env);
const rec = (id) => join(records, "workstreams-workstream", `${id}.json`);

console.log("\n=== open writes a DOMAINS record");
let r = open();
ok("[MKT.SCRIPTS.768] red: neither --kpis nor --no-kpi is refused", r.code !== 0 && !existsSync(rec("52-layout-model")), r.out);
r = open("--kpis", "PLT.MODULES", "--no-kpi", "x", "--how", "PLT.MODULES=A so B");
ok("[MKT.SCRIPTS.768] red: both are refused", r.code !== 0 && !existsSync(rec("52-layout-model")), r.out);
r = open("--kpis", "PLT.MODULES");
ok("[MKT.SCRIPTS.768] red: a KPI with no --how is refused and leaves no record", r.code !== 0 && !existsSync(rec("52-layout-model")), r.out);
r = open("--no-kpi", "internal", "--domains", "PRODUCT,NOPE");
ok("[MKT.SCRIPTS.768] red: a domain the book does not name is refused", r.code !== 0 && /no domain/.test(r.out), r.out);
r = open("--kpis", "PLT.MODULES", "--how", "PLT.MODULES=A so B", "--domains", "PRODUCT,SURFACE", "--done-when", "the page reads");
const one = existsSync(rec("52-layout-model")) ? JSON.parse(readFileSync(rec("52-layout-model"), "utf8")) : {};
ok("[MKT.SCRIPTS.768] green: the next number, the owner, the shape, the domains and Done when", r.code === 0 && one.number === 52 && one.owner === "ana" && one.shape === "DOMAINS" && one.status === "OPEN" && one.doneWhen === "the page reads" && one.domains.join() === "PRODUCT,SURFACE", r.out);
ok("[MKT.SCRIPTS.768] green: its value records are written", existsSync(join(records, "workstreams-value", "52-layout-model.json")) && existsSync(join(records, "workstreams-value-kpi", "52-layout-model-01.json")), r.out);

const attributes = readFileSync(join(root, "devex", ".gitattributes"), "utf8");
ok("[MKT.SCRIPTS.768] green: the devex repository merges event logs by union, each line once", /records\/\*\*\/events\.jsonl merge=union/.test(attributes) && attributes.split("events.jsonl merge=union").length === 2, attributes);

console.log("\n=== layout is kept beside the record");
const dir = join(records, "workstreams-workstream", "52-layout-model");
r = cli(root, ["workstream", "layout", "write", "52-layout-model", "--known", "1.1=customers outside the company"], env);
ok("[MKT.SCRIPTS.769] layout write keeps layout.json beside the record and prints page add lines", r.code === 0 && existsSync(join(dir, "layout.json")) && /workstream page add 52-layout-model/.test(r.out), r.out);
r = cli(root, ["workstream", "layout", "answer", "52-layout-model", "1.2", "--said", "retail"], env);
const held = JSON.parse(readFileSync(join(dir, "layout.json"), "utf8"));
ok("[MKT.SCRIPTS.769] an answer is a decision the section cites, and an event line is kept", r.code === 0 && held.sections.find((s) => s.id === "1.2").state === "PROPOSED" && /layout answered/.test(readFileSync(join(dir, "events.jsonl"), "utf8")), r.out);
r = cli(root, ["workstream", "layout", "check", "52-layout-model"], env);
ok("[MKT.SCRIPTS.769] check refuses while a section is Pending", r.code !== 0 && /Pending/.test(r.out), r.out);

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
