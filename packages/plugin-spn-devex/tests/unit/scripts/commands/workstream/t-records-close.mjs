// The close gate of a workstream of records reads the records (RULE.DEVEX.WORKSPACE.463, .624): everything not accounted for is named at once, and a
// workstream whose work is all accounted for closes. It reads no row and no arc.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";
import { closeFaults } from "../../../../../src/scripts/lib/record-lifecycle.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("records-close", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
const put = (type, id, body) => { mkdirSync(join(records, `workstreams-${type}`), { recursive: true }); writeFileSync(join(records, `workstreams-${type}`, `${id}.json`), JSON.stringify({ id, isActive: true, ...body })); };
const WS = "51";
put("workstream", WS, { subject: "x", owner: "ana", status: "OPEN" });
put("overview", WS, { workstreamId: WS, noKpi: null });
put("measure", "1", { workstreamId: WS, kpiId: "LEAD_TIME" });
const order = (status) => put("order", `${WS}-O1`, { workstreamId: WS, changeId: "1", order: 1, title: "o", repo: "spn-web", runner: null, claimedUntil: null, status, dependsOn: [], steps: [], entries: [] });
const change = (status, extra = {}) => put("change", "1", { workstreamId: WS, status, decisionIds: [], releaseId: null, kpiIds: [], ...extra });
const git = join(root, "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
const close = () => cli(root, ["workstream", "close", WS], { GIT_CONFIG_GLOBAL: git, SPN_DEVEX_NO_SHARE: "1" });
const named = (words, faults = closeFaults(records, WS)) => faults.some((one) => one.includes(words));

put("decision", "1", { workstreamId: WS, kind: "QUESTION", status: "OPEN", title: "t", words: "w" });
change("RUNNING");
order("RUNNING");
let r = close();
ok("[MKT.SCRIPTS.772] red: an OPEN decision, a RUNNING change and a RUNNING order are named at once", r.code !== 0 && /Q1 is still OPEN|1 is still OPEN/.test(r.out) && r.out.includes("change 1 is still RUNNING") && r.out.includes(`order ${WS}-O1 is still RUNNING`), r.out);
rmSync(join(records, "workstreams-decision", "1.json"));
change("LANDED");
order("LANDED");
ok("[MKT.SCRIPTS.772] red: a change that has LANDED and no release shipped is named", named("no SHIPPED release"));
put("release", "1", { workstreamId: WS, status: "SHIPPED" });
change("SHIPPED", { releaseId: "1", kpiIds: ["REWORK"] });
ok("[MKT.SCRIPTS.772] red: a change's KPI that no Measure holds is named (RULE.DEVEX.WORKSPACE.624)", named("REWORK is no Measure"), closeFaults(records, WS).join("; "));
change("SHIPPED", { releaseId: "1", kpiIds: ["LEAD_TIME"] });
ok("[MKT.SCRIPTS.772] red: a Measure the catalogue no longer holds is named, where the workspace gives a catalogue", named("`LEAD_TIME` is retired", closeFaults(records, WS, new Map([["LEAD_TIME", { retired: true }]]))));
ok("[MKT.SCRIPTS.772] green: with everything accounted for the gate finds nothing", closeFaults(records, WS, new Map([["LEAD_TIME", { retired: false }]])).length === 0, closeFaults(records, WS).join("; "));
r = close();
ok("[MKT.SCRIPTS.772] green: the workstream closes with no arc, row or folder, and says so in the words the closing message reads", r.code === 0 && /^ok · 51 closed$/m.test(r.out), r.out);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
