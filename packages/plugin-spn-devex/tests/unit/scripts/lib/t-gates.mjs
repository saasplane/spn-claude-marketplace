// The gates of a workstream of records: the passes a file's row owes are steps, a done step says how and what, a reply is checked against the open steps.
import { join } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { workspace } from "../../../helpers/fixture.mjs";
import { domainTable, rowsOfFiles, passTexts } from "../../../../src/scripts/lib/domain-table.ts";
import { newOrder, stepDone, stepDrop, withPasses, briefText } from "../../../../src/scripts/lib/order-records.ts";
import { foundFault, proofFault } from "../../../../src/scripts/lib/step-proof.ts";
import { splitFindings } from "../../../../src/scripts/events/stop.ts";
import { checkOpenDecisionsPut, checkOrdersLeftReady, checkReadyNamesSteps } from "../../../../src/scripts/lib/record-reply.ts";
import { closeFaults, handoverText, uncarried } from "../../../../src/scripts/lib/record-lifecycle.ts";
import { waitFault } from "../../../../src/scripts/lib/todo-list.ts";
import { coreFault, covers } from "../../../../src/scripts/lib/core-release.ts";
import { today } from "../../../../src/scripts/lib/workstream-records.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("gates", {});
const records = join(root, "records");
const put = (type, id, body) => { mkdirSync(join(records, `workstreams-${type}`), { recursive: true }); writeFileSync(join(records, `workstreams-${type}`, `${id}.json`), JSON.stringify({ id, isActive: true, ...body })); };

console.log("\n=== the passes a file's row owes are steps");
const rows = domainTable();
ok("[RULE.DEVEX.AGENT.258] green: the table is read from the ref, each row with its passes", rows.length === 10 && rows.every((row) => row.passes.length), JSON.stringify(rows.map((one) => [one.kind, one.passes.length])));
const areas = rowsOfFiles(["spn-x:apps/web-www-ts/src/modules/home/entry/ui/pages/Home.tsx"]);
ok("[RULE.DEVEX.AGENT.257] green: a website's page is the website row, not a general app screen", areas.map((one) => one.kind).join() === "website page", JSON.stringify(areas.map((one) => one.kind)));
const base = { ...newOrder("1", "1", 1, { title: "t", repo: "spn-x" }), status: "RUNNING", runner: "ana" };
const passed = withPasses(base, passTexts(areas));
const owed = passed.order.steps.filter((one) => passed.added.includes(one.text) && !one.text.includes("the docs that describe"));
ok("[RULE.DEVEX.AGENT.258] green: each pass is a step before the landing, a lens's pass a review of that lens", owed.length === 3 && passed.order.steps.at(-1).kind === "LAND" && owed[0].kind === "REVIEW" && owed[0].lens === "MARKETING" && owed[2].kind === "PROVE" && owed[2].lens === null, JSON.stringify(owed));
ok("[RULE.DEVEX.AGENT.258] green: a pass of two views names both in its step and in its brief, and keeps one lens", /`MARKETING` and `VOICE`/.test(owed[0].text) && /REVIEW MARKETING and VOICE · pass/.test(briefText(passed.order, { model: "haiku", limits: "none" })) && owed[0].lens === "MARKETING");
ok("[RULE.DEVEX.AGENT.258] green: a pass is added once", withPasses(passed.order, passTexts(areas)).added.length === 0);
const said = { proof: "read the page", found: "nothing wrong", by: "ana", at: "2026-12-31T00:00:00Z" };
let order = stepDone(passed.order, 1, said).order;
order = stepDone(order, 2, { ...said, proof: "none: the fixture changes no page" }).order;
order = stepDone(order, 3, { ...said, by: "bo", lens: "qa", branch: "feat/001-x", base: "abcdef1", head: "abcdef2" }).order;
order = stepDone(order, 4, said).order;
const land = order.steps.findIndex((one) => one.kind === "LAND") + 1;
const refused = stepDone(order, land, { ...said, merge: "abcdef1", message: "Change: 1\nOrder: 1-O1\n" });
ok("[RULE.DEVEX.AGENT.258] red: an order does not land with a pass open", /pass still owed/.test(refused.fault ?? ""), refused.fault);
ok("[RULE.DEVEX.AGENT.258] red: a pass is dropped only with a reason", /reason/.test(stepDrop(order, 5, "", "ana", said.at).fault ?? ""));
ok("[RULE.DEVEX.AGENT.258] green: the agent reads a pass itself", !("fault" in stepDone(order, 5, said)));

console.log("\n=== a done step says how it was checked and what was found");
ok("[RULE.DEVEX.WORKSPACE.822] red: a bare `done` is refused, as proof and as finding", proofFault("done", [root], "r") !== null && foundFault("done") !== null && foundFault("") !== null);
ok("[RULE.DEVEX.WORKSPACE.822] green: words of the agent's own reading stand, with no run asked", proofFault("read the page at both widths", [root], "r") === null);
ok("[RULE.DEVEX.WORKSPACE.822] red: a commit that no checkout holds is refused", /holds/.test(proofFault("checked at commit abcdef12", [root], "r") ?? ""));
ok("[RULE.DEVEX.WORKSPACE.822] red: a run nobody recorded is refused", /no run/.test(proofFault("ran run full-1231 over it", [root], "r") ?? ""));
ok("[RULE.DEVEX.WORKSPACE.822] red: a named commit that cannot be read here is said, never passed", /on this machine/.test(proofFault("checked at commit abcdef12", [join(root, "nowhere")], "spn-y") ?? ""));

console.log("\n=== a reply is checked against the records");
put("workstream", "1", { status: "OPEN", owner: "ana" });
put("order", "1-O1", { ...base, order: 1, changeId: "1", steps: [{ kind: "WRITE", text: "write it", status: "TODO" }, { kind: "TEST", text: "test it", status: "DROPPED", proof: "docs only" }] });
ok("[RULE.DEVEX.WORKSPACE.823] red: a turn that ends on a promise with a step waiting is sent back", checkOrdersLeftReady(records, "ana", true).length === 1);
ok("[RULE.DEVEX.WORKSPACE.823] red: ready said with a step open, and a dropped step unnamed, are both said", checkReadyNamesSteps(records, "1-O1 is ready.").map((one) => one.check).join() === "ready-open-steps,ready-dropped-steps");
ok("[RULE.DEVEX.WORKSPACE.823] green: a ready claim is said while work runs, never held for a later reply", splitFindings(checkReadyNamesSteps(records, "1-O1 is ready."), true).held.length === 0);
ok("[RULE.DEVEX.WORKSPACE.823] red: `all of it is ready` is read against the window's workstream", checkReadyNamesSteps(records, "All of it is ready.", new Set(["1"])).some((one) => /1-O1 step 1/.test(one.message)));
ok("[RULE.DEVEX.WORKSPACE.823] green: and against no workstream the window does not hold", checkReadyNamesSteps(records, "All of it is ready.").length === 0 && checkReadyNamesSteps(records, "All of it is not ready yet.", new Set(["1"])).length === 0);
ok("[RULE.DEVEX.WORKSPACE.823] green: a reply that names no order is left alone", checkReadyNamesSteps(records, "The page is ready.").length === 0 && checkReadyNamesSteps(records, "1-O1 is not ready.").length === 0);
for (const id of ["2", "3", "4", "5"]) put("decision", id, { workstreamId: "1", status: "OPEN", title: `q${id}` });
ok("[RULE.DEVEX.WORKSPACE.544] red: four open decisions in a reply are sent back with the ones to hold", /hold Q5/.test(checkOpenDecisionsPut(records, "Answer Q2, Q3, Q4 and Q5.")[0]?.message ?? ""));
ok("[RULE.DEVEX.WORKSPACE.544] green: three stand", checkOpenDecisionsPut(records, "Answer Q2, Q3 and Q4.").length === 0);
ok("[RULE.DEVEX.WORKSPACE.823] green: an open decision lets the turn wait", checkOrdersLeftReady(records, "ana", true).length === 0);

console.log("\n=== close, handover and what a decision owes");
put("decision", "6", { workstreamId: "1", status: "ANSWERED", title: "first", decidedAt: "2026-12-31T00:00:00Z" });
put("decision", "7", { workstreamId: "1", status: "ANSWERED", title: "second", replacesIds: ["6"], decidedAt: "2026-12-31T00:00:00Z" });
put("decision", "8", { workstreamId: "1", status: "ANSWERED", title: "said", noWork: "nothing to change here" });
ok("[RULE.DEVEX.WORKSPACE.814] green: a replaced decision and one that needs no work owe nothing; the one that replaces does", uncarried(records, "1").map((one) => one.id).join() === "7", JSON.stringify(uncarried(records, "1").map((one) => one.id)));
ok("[MKT.SCRIPTS.772] red: the close refuses an answered decision that no step carries", closeFaults(records, "1").some((one) => /^Q7 is ANSWERED/.test(one)));
const handed = handoverText(records, "1", null, {});
ok("[MKT.SCRIPTS.773] green: the handover carries every open order, open decision and decision in no step", /open orders: 1-O1 RUNNING/.test(handed) && /open decisions: Q2 q2/.test(handed) && /in no step: Q7 second/.test(handed), handed);

console.log("\n=== core goes first");
put("change", "1", { workstreamId: "1", status: "LANDED", decisionIds: [] });
put("change", "2", { workstreamId: "1", status: "PLANNED", decisionIds: [] });
put("order", "1-O2", { ...base, id: "1-O2", order: 2, changeId: "1", repo: "spn-support-ts", status: "LANDED" });
const app = { id: "1-O3", changeId: "2", repo: "spn-platform-ts", dependsOn: ["1-O2"] };
ok("[RULE.DEVEX.WORKSPACE.821] red: a wait on a core order does not end when it lands", /not installed/.test(waitFault(records, app) ?? ""), waitFault(records, app));
ok("[RULE.DEVEX.WORKSPACE.821] green: a core order's wait ends when it lands", waitFault(records, { ...app, repo: "spn-claude-marketplace" }) === null);
ok("[RULE.DEVEX.WORKSPACE.821] red: an order outside the core is not claimed while a core order has not shipped", /core goes first/.test(coreFault(records, app) ?? ""));
ok("[RULE.DEVEX.WORKSPACE.821] green: a newer installed version covers a release", covers("0.187.0", "0.186.0") && covers("30.0.2-local.2+a", "30.0.2-local.1") && !covers("0.186.0", "0.187.0"));
ok("[RULE.DEVEX.WORKSPACE.826] green: a record's day is a calendar day", /^\d{4}-\d\d-\d\d$/.test(today()));

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
