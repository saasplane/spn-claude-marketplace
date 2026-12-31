// The close gate of a workstream of records reads the records (RULE.DEVEX.WORKSPACE.463, .624): everything not accounted for is named at once, and a
// workstream whose work is all accounted for closes. It reads no row and no arc.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";
import { execFileSync } from "node:child_process";
import { parkedLines } from "../../../../../src/scripts/events/orientation.ts";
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
// RULE.DEVEX.WORKSPACE.778: a commit of the work after the newest ship is one no full run proved.
put("release", "1", { workstreamId: WS, status: "SHIPPED", shippedAt: "2026-01-02T00:00:00.000Z" });
const web = join(root, "spn-web");
mkdirSync(web, { recursive: true });
const gitIn = (...args) => execFileSync("git", args, { cwd: web, stdio: "ignore", env: { ...process.env, GIT_CONFIG_GLOBAL: git } });
gitIn("init", "-q");
writeFileSync(join(web, "a.ts"), "a\n");
gitIn("add", "a.ts");
gitIn("commit", "-q", "-m", `fix: late\n\nOrder: ${WS}-O1`);
r = close();
ok("[RULE.DEVEX.WORKSPACE.778] red: a commit of the work after the newest shipped release stops the close", r.code !== 0 && r.out.includes("came after the last release shipped"), r.out);
put("release", "1", { workstreamId: WS, status: "SHIPPED", shippedAt: "2099-01-01T00:00:00.000Z" });
r = close();
ok("[RULE.DEVEX.WORKSPACE.477] green: the close prints the managing ratio", /^split · .*managing to change/m.test(r.out), r.out);
ok("[MKT.SCRIPTS.772] green: the workstream closes with no arc, row or folder, and says so in the words the closing message reads", r.code === 0 && /^ok · 51 closed$/m.test(r.out), r.out);

// RULE.DEVEX.WORKSPACE.503: a suggestion parked with the mark is shown at the next start.
put("workstream", "52", { subject: "y", owner: "ana", status: "OPEN" });
put("decision", "7", { workstreamId: "52", kind: "SUGGESTION", status: "OPEN", title: "Work in pairs", words: "w" });
const park = (...more) => cli(root, ["workstream", "decision", "state", "set", "7", "parked", "--words", "later", ...more], { GIT_CONFIG_GLOBAL: git, SPN_DEVEX_NO_SHARE: "1" });
r = park("--changes-work");
ok("[RULE.DEVEX.WORKSPACE.503] green: a records suggestion parked with the mark is shown at the start", r.code === 0 && parkedLines(root).join("\n").includes('052 S7 "Work in pairs"'), `${r.out} | ${parkedLines(root).join()}`);
put("decision", "7", { workstreamId: "52", kind: "SUGGESTION", status: "OPEN", title: "Work in pairs", words: "w" });
park();
ok("[RULE.DEVEX.WORKSPACE.503] red: parked again without the mark, it is not shown", parkedLines(root).length === 0, parkedLines(root).join());

// RULE.DEVEX.WORKSPACE.485: a release is approved only after its changes' reviews.
put("release", "2", { workstreamId: "52", status: "PLANNED", pullRequests: [], note: null });
put("change", "9", { workstreamId: "52", status: "LANDED", decisionIds: [], deliverableIds: [], releaseId: "2", impact: "ADDITIVE", kpiIds: [] });
put("order", "52-O1", { changeId: "9", order: 1, title: "o", repo: "spn-web", runner: null, claimedUntil: null, status: "RUNNING", dependsOn: [], steps: [{ text: "read it", kind: "REVIEW", status: "TODO", by: null, at: null, proof: null }], entries: [] });
r = cli(root, ["workstream", "release", "approve", "2", "--proof", "9=1/1"], { GIT_CONFIG_GLOBAL: git, SPN_DEVEX_NO_SHARE: "1" });
ok("[RULE.DEVEX.WORKSPACE.485] red: a release whose change's review is open is not approved", r.code !== 0 && r.out.includes("a review is still open") && r.out.includes("52-O1"), r.out);

// RULE.DEVEX.WORKSPACE.624: a change's KPIs are altered after it opened only with the developer's words.
put("workstream", "53", { subject: "z", owner: "ana", status: "OPEN" });
put("measure", "3", { workstreamId: "53", kpiId: "LEAD_TIME" });
put("measure", "4", { workstreamId: "53", kpiId: "REWORK" });
const opened = (kpiIds) => put("change", "11", { workstreamId: "53", words: "w", status: "PLANNED", impact: "ADDITIVE", reach: "PRODUCT", decisionIds: [], deliverableIds: [], isFix: false, foundIn: null, releaseId: null, kpiIds, proof: null, pullRequests: [] });
const altered = () => closeFaults(records, "53").filter((one) => one.includes("altered after it opened"));
opened(["LEAD_TIME"]);
mkdirSync(join(records, "workstreams-change", "11"), { recursive: true });
writeFileSync(join(records, "workstreams-change", "11", "events.jsonl"), `${JSON.stringify({ by: "ana", what: "open", kpis: ["LEAD_TIME"] })}\n`);
ok("[RULE.DEVEX.WORKSPACE.624] green: KPIs as the change opened with them are no fault", altered().length === 0, altered().join());
opened(["REWORK"]);
ok("[RULE.DEVEX.WORKSPACE.624] red: KPIs altered after opening with no words are named", altered().length === 1, closeFaults(records, "53").join("; "));
opened(["LEAD_TIME"]);
const kpis = (...more) => cli(root, ["workstream", "change", "state", "set", "11", "PLANNED", "--kpis", "REWORK", ...more], { GIT_CONFIG_GLOBAL: git, SPN_DEVEX_NO_SHARE: "1" });
r = kpis();
ok("[RULE.DEVEX.WORKSPACE.624] red: the command alters none without the words", r.code !== 0 && r.out.includes("--words"), r.out);
r = kpis("--words", "count rework instead");
ok("[RULE.DEVEX.WORKSPACE.624] green: with the words it writes them, and the close holds nothing against it", r.code === 0 && altered().length === 0, `${r.out} | ${altered().join()}`);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
