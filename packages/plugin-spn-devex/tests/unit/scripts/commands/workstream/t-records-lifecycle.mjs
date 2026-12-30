// `workstream go plan`, `close` and `handover` on a DOMAINS workstream, read from its records.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("records-lifecycle", { "devex/spn.devex.repo.json": JSON.stringify({ type: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
for (const folder of ["workstream", "decision", "part", "page", "change", "order", "release", "value", "value-kpi"]) mkdirSync(join(records, `workstreams-${folder}`), { recursive: true });
const put = (folder, id, body) => writeFileSync(join(records, `workstreams-${folder}`, `${id}.json`), JSON.stringify({ id, isActive: true, ...body }));
const WS = "51-x";
put("workstream", WS, { owner: "ana", status: "OPEN" });
put("page", "P1", { workstreamId: WS, domain: "PRODUCT" });
put("page", "P2", { workstreamId: WS, domain: "SURFACE" });
put("part", "T1", { pageId: "P1" });
put("part", "T2", { pageId: "P2" });
put("change", "C1", { workstreamId: WS, partIds: ["T1"], status: "PLANNED" });
put("change", "C2", { workstreamId: WS, partIds: ["T2"], status: "PLANNED" });
const order = (n, change, repo, dependsOn, extra = {}) => put("order", `${WS}-O${n}`, { changeId: change, order: n, title: `o${n}`, repo, runner: null, claimedUntil: null, status: "PLANNED", dependsOn, steps: [{ kind: "WRITE", text: "w", status: "TODO" }], ledger: [], ...extra });
order(1, "C2", "spn-web", [`${WS}-O2`]);
order(2, "C1", "spn-contract", []);
const git = join(root, "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
const env = { GIT_CONFIG_GLOBAL: git };
const run = (...args) => cli(root, ["workstream", ...args], env);

console.log("\n=== go plan");
let r = run("go", "plan", WS);
const at = (needle) => r.out.indexOf(needle);
ok("[MKT.SCRIPTS.771] the orders come in dependency order, Product before Surface, with the repositories' one run each", r.code === 0 && at(`${WS}-O2`) >= 0 && at(`${WS}-O2`) < at(`${WS}-O1`) && /one full run for each repository \(spn-contract, spn-web\)/.test(r.out), r.out);
order(3, "C1", "spn-x", ["nope"]);
r = run("go", "plan", WS);
ok("[MKT.SCRIPTS.771] red: a dependency on an order the workstream lacks is refused", r.code !== 0 && /depends on nope/.test(r.out), r.out);
order(3, "C1", "spn-x", [`${WS}-O4`]); order(4, "C1", "spn-x", [`${WS}-O3`]);
r = run("go", "plan", WS);
ok("[MKT.SCRIPTS.771] red: a cycle is refused", r.code !== 0 && /wait on each other/.test(r.out), r.out);

console.log("\n=== close");
put("decision", "D1", { workstreamId: WS, status: "PROPOSED" });
put("decision", "D2", { workstreamId: WS, status: "DECIDED", landedIn: null });
put("change", "C3", { workstreamId: WS, partIds: [], status: "LANDED" });
r = run("close", WS);
ok("[MKT.SCRIPTS.772] red: PROPOSED, unlanded, landed-unshipped and no value are each named, and nothing changes", r.code !== 0 && /D1 is still PROPOSED/.test(r.out) && /D2 is DECIDED and landed nowhere/.test(r.out) && /C3 has LANDED/.test(r.out) && /no value record/.test(r.out) && JSON.parse(readFileSync(join(records, "workstreams-workstream", `${WS}.json`), "utf8")).status === "OPEN", r.out);
put("decision", "D1", { workstreamId: WS, status: "DROPPED" });
put("decision", "D2", { workstreamId: WS, status: "DECIDED", landedIn: "repo:file:L1" });
put("change", "C3", { workstreamId: WS, partIds: [], status: "SHIPPED" });
put("release", "R1", { workstreamId: WS, status: "SHIPPED", changeIds: ["C3"] });
put("value", WS, { workstreamId: WS, why: "w", noKpi: "internal" });
r = run("close", WS);
const closed = JSON.parse(readFileSync(join(records, "workstreams-workstream", `${WS}.json`), "utf8"));
ok("[MKT.SCRIPTS.772] green: with everything accounted for the record is CLOSED with the day", r.code === 0 && closed.status === "CLOSED" && /^\d{4}-\d\d-\d\d$/.test(closed.closedAt), r.out);

console.log("\n=== handover");
put("order", `${WS}-O2`, { changeId: "C1", order: 2, title: "o2", repo: "spn-contract", runner: "ana", claimedUntil: null, status: "RUNNING", dependsOn: [], steps: [{ kind: "WRITE", text: "w", status: "DONE" }, { kind: "REVIEW", text: "r", status: "TODO" }], ledger: [] });
r = run("handover", WS, "--continue", "finish the review", "--do-not-touch", "nothing");
ok("[MKT.SCRIPTS.773] the block names the running order, its runner and step, and the two lines", r.code === 0 && /O2 RUNNING by ana at step 2 of 2 \(REVIEW\)/.test(r.out) && /continue: finish the review/.test(r.out) && /do not touch: nothing/.test(r.out), r.out);
ok("[MKT.SCRIPTS.773] and it is logged on the record", /"what":"handover"/.test(readFileSync(join(records, "workstreams-workstream", WS, "events.jsonl"), "utf8")));

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
