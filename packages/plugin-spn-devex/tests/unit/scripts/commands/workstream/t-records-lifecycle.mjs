// `workstream go plan`, `close` and `handover` on a DOMAINS workstream, read from its records.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";
import { standingDirectionLines } from "../../../../../src/scripts/events/orientation.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("records-lifecycle", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
// Each record type's folder is its code in lowercase with dashes, as the dataset derives it.
const folderOf = (type) => `workstreams-${type}`;
for (const folder of ["workstream", "decision", "deliverable", "page", "change", "order", "release", "overview"]) mkdirSync(join(records, folderOf(folder)), { recursive: true });
const put = (folder, id, body) => writeFileSync(join(records, folderOf(folder), `${id}.json`), JSON.stringify({ id, isActive: true, ...body }));
const WS = "51";
put("workstream", WS, { subject: "x", owner: "ana", status: "OPEN" });
put("page", "1", { workstreamId: WS, domain: "PRODUCT" });
put("page", "2", { workstreamId: WS, domain: "SURFACE" });
put("deliverable", "1", { pageId: "1" });
put("deliverable", "2", { pageId: "2" });
put("change", "1", { workstreamId: WS, deliverableIds: ["1"], status: "PLANNED" });
put("change", "2", { workstreamId: WS, deliverableIds: ["2"], status: "PLANNED" });
const order = (n, change, repo, dependsOn, extra = {}) => put("order", `${WS}-O${n}`, { changeId: change, order: n, title: `o${n}`, repo, runner: null, claimedUntil: null, status: "PLANNED", dependsOn, steps: [{ kind: "WRITE", text: "w", status: "TODO" }], ledger: [], ...extra });
order(1, "2", "spn-web", [`${WS}-O2`]);
order(2, "1", "spn-contract", []);
const git = join(root, "gitconfig-ana");
writeFileSync(git, "[user]\n\temail = ana@example.com\n");
const env = { GIT_CONFIG_GLOBAL: git };
const run = (...args) => cli(root, ["workstream", ...args], env);

console.log("\n=== go plan");
let r = run("go", "plan", WS);
const at = (needle) => r.out.indexOf(needle);
ok("[MKT.SCRIPTS.771] the orders come in dependency order, Product before Surface, with the repositories' one run each", r.code === 0 && at(`${WS}-O2`) >= 0 && at(`${WS}-O2`) < at(`${WS}-O1`) && /one full run for each repository \(spn-contract, spn-web\)/.test(r.out), r.out);
order(3, "1", "spn-x", ["nope"]);
r = run("go", "plan", WS);
ok("[MKT.SCRIPTS.771] red: a dependency on an order the workstream lacks is refused", r.code !== 0 && /depends on nope/.test(r.out), r.out);
order(3, "1", "spn-x", [`${WS}-O4`]); order(4, "1", "spn-x", [`${WS}-O3`]);
r = run("go", "plan", WS);
ok("[MKT.SCRIPTS.771] red: a cycle is refused", r.code !== 0 && /wait on each other/.test(r.out), r.out);

console.log("\n=== close");
put("decision", "1", { workstreamId: WS, status: "OPEN" });
put("decision", "2", { workstreamId: WS, status: "ANSWERED", noWork: "said at the time" });
put("change", "3", { workstreamId: WS, deliverableIds: [], status: "LANDED" });
r = run("close", WS);
ok("[MKT.SCRIPTS.772] red: an OPEN decision, a landed-unshipped change and no Overview are each named, and nothing changes", r.code !== 0 && /1 is still OPEN/.test(r.out) && !/(?:^|[;:] )2 is/.test(r.out) && /3 has LANDED/.test(r.out) && /no Overview/.test(r.out) && JSON.parse(readFileSync(join(records, "workstreams-workstream", `${WS}.json`), "utf8")).status === "OPEN", r.out);
put("decision", "1", { workstreamId: WS, status: "DROPPED" });
r = run("close", WS);
ok("[MKT.SCRIPTS.772] red: a planned change and a waiting order hold the close", r.code !== 0 && /change 1 is still PLANNED/.test(r.out) && /order 51-O1 is still PLANNED/.test(r.out), r.out);
for (const id of ["1", "2"]) put("change", id, { workstreamId: WS, deliverableIds: [id], status: "SHIPPED", releaseId: "1" });
for (const n of [1, 2, 3, 4]) put("order", `${WS}-O${n}`, { changeId: "1", order: n, title: "o", repo: "r", status: n === 4 ? "STOPPED" : "LANDED", dependsOn: [], steps: [], runner: null, claimedUntil: null });
put("change", "3", { workstreamId: WS, deliverableIds: [], status: "SHIPPED", releaseId: "1" });
put("release", "1", { workstreamId: WS, status: "SHIPPED" });
put("overview", WS, { goal: "g", doneWhen: "d", noKpi: "internal", body: null });
r = run("close", WS);
const closed = JSON.parse(readFileSync(join(records, "workstreams-workstream", `${WS}.json`), "utf8"));
ok("[MKT.SCRIPTS.772] green: with everything accounted for the record is CLOSED with the day", r.code === 0 && closed.status === "CLOSED" && /^\d{4}-\d\d-\d\d$/.test(closed.closedAt), r.out);

console.log("\n=== handover");
put("order", `${WS}-O2`, { changeId: "1", order: 2, title: "o2", repo: "spn-contract", runner: "ana", claimedUntil: null, status: "RUNNING", dependsOn: [], steps: [{ kind: "WRITE", text: "w", status: "DONE" }, { kind: "REVIEW", text: "r", status: "TODO" }], ledger: [] });
r = run("handover", WS, "--continue", "finish the review", "--do-not-touch", "nothing");
ok("[MKT.SCRIPTS.773] the block names the running order, its runner and step, and the two lines", r.code === 0 && /O2 RUNNING by ana at step 2 of 2 \(REVIEW\)/.test(r.out) && /continue: finish the review/.test(r.out) && /do not touch: nothing/.test(r.out), r.out);
ok("[MKT.SCRIPTS.773] and it is logged on the record", /"what":"handover"/.test(readFileSync(join(records, "workstreams-workstream", WS, "events.jsonl"), "utf8")));

console.log("\n=== standing directions");
const W2 = "52";
put("workstream", W2, { subject: "y", owner: "ana", status: "OPEN" });
put("decision", "20", { workstreamId: W2, kind: "QUESTION", status: "ANSWERED", title: "carried", words: "carried", answer: "build the list page", decidedAt: "2026-12-30T10:00:00Z" });
put("change", "20", { workstreamId: W2, deliverableIds: [], decisionIds: ["20"], status: "PLANNED" });
put("decision", "21", { workstreamId: W2, kind: "QUESTION", status: "ANSWERED", title: "pins", words: "pins", answer: "nothing is pushed while a pin is local", noWork: "it holds for the whole workstream", decidedAt: "2026-12-29T10:00:00Z" });
let start = standingDirectionLines(root).join("\n");
ok("[RULE.DEVEX.WORKSPACE.783] the session start prints the answered decision that needs no work, with its number, the words and the reason, and not the one a change carries", /Standing directions for 52/.test(start) && /Q21 "nothing is pushed while a pin is local" — it holds for the whole workstream/.test(start) && !/build the list page|Q20/.test(start), start);
r = run("handover", W2);
ok("[RULE.DEVEX.WORKSPACE.783] the handover carries the same list", /Standing directions:\n  - Q21 "nothing is pushed while a pin is local" — it holds for the whole workstream\n/.test(r.out), r.out);
put("decision", "22", { workstreamId: W2, kind: "QUESTION", status: "ANSWERED", title: "pins again", words: "x", answer: "push nothing at all", noWork: "it replaces the pin direction", replacesIds: ["21"], decidedAt: "2026-12-31T10:00:00Z" });
start = standingDirectionLines(root).join("\n");
ok("[RULE.DEVEX.WORKSPACE.783] a replaced decision is left out", /Q22 /.test(start) && !/Q21 /.test(start), start);
for (let n = 30; n < 41; n += 1) put("decision", String(n), { workstreamId: W2, kind: "QUESTION", status: "ANSWERED", title: "t", words: "w", answer: `direction ${n}`, noWork: "holds throughout the work", decidedAt: `2027-01-${n - 29 < 10 ? "0" : ""}${n - 29}T10:00:00Z` });
const printed = standingDirectionLines(root);
ok("[RULE.DEVEX.WORKSPACE.783] past ten it prints ten, newest first, says how many more and the command that lists them", printed.filter((line) => line.startsWith("  - ")).length === 10 && /Q40 /.test(printed[1]) && /and 2 more: `spn-devex workstream decision list 52 --state answered`/.test(printed.at(-1)), printed.join("\n"));
put("workstream", W2, { subject: "y", owner: "ana", status: "PAUSED" });
ok("[RULE.DEVEX.WORKSPACE.783] a workstream that is not open prints none", standingDirectionLines(root).length === 0);

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
