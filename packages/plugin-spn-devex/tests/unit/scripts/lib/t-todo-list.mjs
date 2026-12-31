// The todo list of a workstream of the dataset: read from its orders, steps and decisions, printed at the session start, and what a claim and a reply are held to.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../helpers/fixture.mjs";
import { cli } from "../../../helpers/workstream-fixture.mjs";
import { checkDecidedInTodo, todoLines, todoStartLines, uncarried, waitFault } from "../../../../src/scripts/lib/todo-list.ts";
import { todoLinesOf } from "../../../../src/scripts/events/orientation.ts";
import { readOrder } from "../../../../src/scripts/lib/order-records.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = workspace("todo-list", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
const put = (type, record) => { mkdirSync(join(records, `workstreams-${type}`), { recursive: true }); writeFileSync(join(records, `workstreams-${type}`, `${record.id}.json`), JSON.stringify({ isActive: true, ...record })); };
const step = (kind, text, status = "TODO") => ({ text, kind, status, by: null, at: null, proof: null });
const order = (n, over = {}) => ({ id: `54-O${n}`, changeId: "1", order: n, title: `order ${n}`, summary: null, repo: "r", runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [step("WRITE", "write it"), step("REVIEW", "read it")], ledger: [], brief: null, report: null, ...over });

put("workstream", { id: "54", number: 54, subject: "apps-review", name: "Apps review", status: "OPEN", owner: "ana" });
put("workstream", { id: "55", number: 55, subject: "search", name: "Search", status: "BACKLOG", owner: "ana" });
put("change", { id: "1", workstreamId: "54", words: "fix the menu", status: "PLANNED", decisionIds: ["1"], deliverableIds: [], isFix: false });
const decided = (id, over = {}) => ({ id, workstreamId: "54", kind: "QUESTION", status: "ANSWERED", title: `decision ${id}`, words: "w", answer: "w", decidedAt: "2026-12-31T10:00:00Z", deliverableIds: [], ...over });
put("decision", decided("1"));
put("order", order(1, { steps: [{ ...step("WRITE", "install first"), decisionId: "1" }, step("REVIEW", "read it")] }));
put("order", order(2, { dependsOn: ["54-O1"] }));

console.log("\n=== the list is read from the records");
const listed = todoLines(records, "54").join("\n");
ok("[MKT.SCRIPTS.811] green: every order and step is a line, in the order they run", listed.indexOf("54-O1") < listed.indexOf("54-O2") && /1\. install first/.test(listed), listed);
ok("[MKT.SCRIPTS.811] green: an order that waits says on what", /54-O2 · order 2 · waits on 54-O1/.test(listed), listed);
ok("[RULE.DEVEX.WORKSPACE.814] green: a decision a step carries is not listed as left out", uncarried(records, "54").length === 0);
put("decision", decided("2"));
ok("[RULE.DEVEX.WORKSPACE.814] red: a decision no change rests on is listed", uncarried(records, "54").map((one) => one.id).join() === "2" && /in no step yet/.test(todoLines(records, "54").join("\n")));
put("change", { id: "1", workstreamId: "54", words: "fix the menu", status: "PLANNED", decisionIds: ["1", "2"], deliverableIds: [], isFix: false });
ok("[RULE.DEVEX.WORKSPACE.814] red: a decision its change names and no order's step holds is still listed", uncarried(records, "54").map((one) => one.id).join() === "2");

console.log("\n=== the session start prints it");
const start = todoLinesOf(root).join("\n");
ok("[MKT.HOOKS.664] green: an open workstream's next orders are printed, with the first open step", /Todo, 54 Apps review/.test(start) && /54-O1 .* step 1: install first/.test(start), start);
ok("[MKT.HOOKS.664] green: what was decided and left out is printed", /in no step yet: Q2 \(decision 2\)/.test(start), start);
ok("[MKT.HOOKS.664] red: a workstream in the backlog prints nothing", !/55/.test(start), start);
ok("[MKT.HOOKS.664] green: a long list is cut with a count", /and 1 more/.test(todoStartLines(records, 1).join("\n")));

console.log("\n=== a reply that leaves a decision out is sent back");
const at = (iso) => new Date(iso).getTime();
ok("[MKT.HOOKS.665] red: a decision answered in the turn and in no step is found", checkDecidedInTodo(records, at("2026-12-31T09:00:00Z")).length === 1);
ok("[MKT.HOOKS.665] green: a decision of an earlier turn is not raised again", checkDecidedInTodo(records, at("2026-12-31T11:00:00Z")).length === 0);

console.log("\n=== an order starts in its turn");
ok("[MKT.SCRIPTS.812] red: an order that waits is refused, naming what it waits on", /54-O1 \(PLANNED\)/.test(waitFault(records, readOrder(records, "54-O2")) ?? ""));
const gitconfig = join(root, "gitconfig");
writeFileSync(gitconfig, "[user]\n\temail = ana@example.com\n");
const run = (...args) => cli(root, ["workstream", ...args], { GIT_CONFIG_GLOBAL: gitconfig });
const held = (n) => JSON.parse(readFileSync(join(records, "workstreams-order", `54-O${n}.json`), "utf8"));
const early = run("order", "claim", "54-O2");
ok("[MKT.SCRIPTS.812] red: `order claim` out of turn is refused and writes nothing", early.code !== 0 && /waits on 54-O1/.test(early.out) && held(2).runner === null, early.out);
const taken = run("order", "take", "54-O2", "--reason", "now");
ok("[MKT.SCRIPTS.812] red: `order take` is no way round it", taken.code !== 0 && held(2).status === "PLANNED", taken.out);
const mute = run("order", "after", "54-O2", "--on", "none");
ok("[MKT.SCRIPTS.812] red: the order changes only with the person's words", mute.code !== 0 && /--words/.test(mute.out), mute.out);
const loop = run("order", "after", "54-O1", "--on", "54-O2", "--words", "swap");
ok("[MKT.SCRIPTS.812] red: orders left waiting on each other are refused and put back", loop.code !== 0 && held(1).dependsOn.length === 0, loop.out);
const moved = run("order", "after", "54-O2", "--on", "none", "--words", "do the second now");
ok("[MKT.SCRIPTS.812] green: moved on the person's words, which the log keeps", moved.code === 0 && held(2).dependsOn.length === 0 && /do the second now/.test(readFileSync(join(records, "workstreams-order", "54-O2", "events.jsonl"), "utf8")), moved.out);
ok("[MKT.SCRIPTS.812] green: then it is claimed", run("order", "claim", "54-O2").code === 0 && held(2).runner === "ana");
const shown = run("todo", "54");
ok("[MKT.SCRIPTS.811] green: `workstream todo` prints the list", shown.code === 0 && /0 of 2 order\(s\) done/.test(shown.out) && /running · ana/.test(shown.out), shown.out);
ok("[MKT.SCRIPTS.811] red: a workstream the dataset does not hold is refused", run("todo", "99").code !== 0);

console.log(failed ? `\n${failed} of ${total} FAILED` : `\n${total} passed`);
process.exit(failed ? 1 : 0);
