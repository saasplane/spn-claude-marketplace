// `workstream value set` on a DOMAINS workstream — the value record and one KPI record for each code, written by the owner.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli, writeCatalogue } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("value-records", { "devex/sprepo.json": JSON.stringify({ type: "DEVEX" }) });
writeCatalogue(root, [{ code: "PLT.MODULES" }, { code: "PLT.APPS" }]);
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
mkdirSync(join(records, "workstreams-workstream"), { recursive: true });
writeFileSync(join(records, "workstreams-workstream", "51-x.json"), JSON.stringify({ id: "51-x", owner: "ana" }));
const mk = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n`); return file; };
const as = (login, ...args) => cli(root, ["workstream", "value", "set", "51-x", ...args], { GIT_CONFIG_GLOBAL: mk(login) });
const kpi = (n) => join(records, "workstreams-value-kpi", `51-x-${n}.json`);
const read = (file) => JSON.parse(readFileSync(file, "utf8"));

console.log("\n=== value set writes the records");
let r = as("ana", "--kpis", "PLT.MODULES", "--why", "one door");
ok("[MKT.SCRIPTS.767] red: a KPI with no --how is refused", r.code !== 0 && /PLT.MODULES has no `how`/.test(r.out) && !existsSync(join(records, "workstreams-value")), r.out);
r = as("ana", "--kpis", "PLT.MODULES", "--no-kpi", "none", "--how", "PLT.MODULES=A so B", "--why", "w");
ok("[MKT.SCRIPTS.767] red: both --kpis and --no-kpi are refused", r.code !== 0 && /not both/.test(r.out), r.out);
r = as("bo", "--kpis", "PLT.MODULES", "--how", "PLT.MODULES=A so B", "--why", "w");
ok("[MKT.SCRIPTS.767] red: a login that is not the owner is refused", r.code !== 0 && /owner's/.test(r.out), r.out);
r = as("ana", "--kpis", "PLT.NOPE", "--how", "PLT.NOPE=A so B", "--why", "w");
ok("[MKT.SCRIPTS.767] red: a code the catalogue lacks is refused", r.code !== 0 && !existsSync(kpi("01")), r.out);
r = as("ana", "--kpis", "PLT.MODULES", "--how", "PLT.MODULES=A so B", "--expected-text", "PLT.MODULES=no reading yet", "--basis", "PLT.MODULES=counts mounted modules", "--why", "one door");
ok("[MKT.SCRIPTS.767] green: the owner writes the value and the KPI records", r.code === 0 && read(join(records, "workstreams-value", "51-x.json")).why === "one door" && read(kpi("01")).kpi === "PLT.MODULES" && read(kpi("01")).isActive === true, r.out);
r = as("ana", "--kpis", "PLT.APPS", "--how", "PLT.APPS=C so D", "--why", "one door");
ok("[MKT.SCRIPTS.767] green: a dropped KPI stays inactive and a new one takes the next id", r.code === 0 && read(kpi("01")).isActive === false && read(kpi("02")).kpi === "PLT.APPS", r.out);
r = as("ana", "--no-kpi", "an internal tool", "--why", "none moves");
ok("[MKT.SCRIPTS.767] green: no KPI says why", r.code === 0 && read(join(records, "workstreams-value", "51-x.json")).noKpi === "an internal tool" && read(kpi("02")).isActive === false, r.out);

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
