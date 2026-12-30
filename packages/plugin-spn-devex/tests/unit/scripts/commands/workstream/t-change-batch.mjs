// `workstream change batch` — one change for each line of a file, all or none.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("change-batch", { "devex/spn.devex.repo.json": JSON.stringify({ type: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
for (const folder of ["workstreams-workstream", "workstreams-decision", "workstreams-part", "workstreams-change"]) mkdirSync(join(records, folder), { recursive: true });
const put = (folder, id, body) => writeFileSync(join(records, folder, `${id}.json`), JSON.stringify({ id, ...body }));
put("workstreams-workstream", "51-x", { owner: "ana" });
put("workstreams-decision", "D1", { status: "DECIDED" });
put("workstreams-decision", "D2", { status: "PROPOSED" });
put("workstreams-part", "T1", {});
const git = join(root, "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
const env = { GIT_CONFIG_GLOBAL: git };
const batch = (text, ...more) => { const file = join(root, "batch.txt"); writeFileSync(file, text); return cli(root, ["workstream", "change", "batch", "51-x", file, ...more], env); };
const held = () => readdirSync(join(records, "workstreams-change")).filter((name) => name.endsWith(".json")).length;

let r = batch("add the door | D1\nrename it | D2\n");
ok("[MKT.SCRIPTS.770] red: a decision that is not DECIDED refuses the whole batch", r.code !== 0 && /D2 is PROPOSED/.test(r.out) && held() === 0, r.out);
r = batch("add the door | D1 | T9\n");
ok("[MKT.SCRIPTS.770] red: a part the dataset lacks is refused", r.code !== 0 && /finds no part/.test(r.out) && held() === 0, r.out);
r = batch("add the door |\n");
ok("[MKT.SCRIPTS.770] red: a line with no decisions is refused", r.code !== 0 && held() === 0, r.out);
r = batch("add the door | D1\n", "--dry-run");
ok("[MKT.SCRIPTS.770] green: --dry-run counts and writes nothing", r.code === 0 && /1 change/.test(r.out) && held() === 0, r.out);
r = batch("add the door | D1 | T1\n# note\nadd the sign | D1\n");
ok("[MKT.SCRIPTS.770] green: one PLANNED change for each line", r.code === 0 && held() === 2, r.out);

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
