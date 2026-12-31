// `workstream change batch` — one change for each line of a file, all or none.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("change-batch", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
for (const folder of ["workstreams-workstream", "workstreams-decision", "workstreams-deliverable", "workstreams-change"]) mkdirSync(join(records, folder), { recursive: true });
const put = (folder, id, body) => writeFileSync(join(records, folder, `${id}.json`), JSON.stringify({ id, ...body }));
put("workstreams-workstream", "51", { subject: "x", owner: "ana" });
put("workstreams-decision", "1", { workstreamId: "51", status: "ANSWERED" });
put("workstreams-decision", "2", { workstreamId: "51", status: "OPEN" });
mkdirSync(join(records, "workstreams-page"), { recursive: true });
put("workstreams-page", "1", { workstreamId: "51", domain: "APPS" });
put("workstreams-deliverable", "1", { pageId: "1" });
const git = join(root, "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
const env = { GIT_CONFIG_GLOBAL: git };
const batch = (text, ...more) => { const file = join(root, "batch.txt"); writeFileSync(file, text); return cli(root, ["workstream", "change", "batch", "51", file, ...more], env); };
const held = () => readdirSync(join(records, "workstreams-change")).filter((name) => name.endsWith(".json")).length;

let r = batch("add the door | ADDITIVE | 1\nrename it | ADDITIVE | 2\n");
ok("[MKT.SCRIPTS.770] red: a decision that is not ANSWERED refuses the whole batch", r.code !== 0 && /2 is OPEN/.test(r.out) && held() === 0, r.out);
r = batch("add the door | ADDITIVE | 1 | 9\n");
ok("[MKT.SCRIPTS.770] red: a deliverable the dataset lacks is refused", r.code !== 0 && /finds no deliverable/.test(r.out) && held() === 0, r.out);
r = batch("add the door | ADDITIVE |\n");
ok("[MKT.SCRIPTS.770] red: a line with no impact is refused", batch("add the door | | 1\n").code !== 0 && held() === 0);
ok("[MKT.SCRIPTS.770] red: a line with no decisions is refused", r.code !== 0 && held() === 0, r.out);
r = batch("add the door | ADDITIVE | 1\n", "--dry-run");
ok("[MKT.SCRIPTS.770] green: --dry-run counts and writes nothing", r.code === 0 && /1 change/.test(r.out) && held() === 0, r.out);
r = batch("add the door | ADDITIVE | 1 | 1\n# note\nadd the sign | BREAKING | 1\n");
ok("[MKT.SCRIPTS.770] green: one PLANNED change for each line", r.code === 0 && held() === 2, r.out);

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
