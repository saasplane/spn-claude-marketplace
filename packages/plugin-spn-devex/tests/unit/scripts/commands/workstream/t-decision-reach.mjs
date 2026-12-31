// `decision reach`, `go hold|resume --decision` and the verbs that replace an answer: the orders a changed decision reaches are listed, held for it alone,
// and run again only when the plan's own check passes (RULE.DEVEX.WORKSPACE.459).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";

let failed = 0, total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };
const R = "[RULE.DEVEX.WORKSPACE.459]";

const root = workspace("decision-reach", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
for (const type of ["workstream", "change", "order", "decision"]) mkdirSync(join(records, `workstreams-${type}`), { recursive: true });
const put = (type, id, body) => writeFileSync(join(records, `workstreams-${type}`, `${id}.json`), JSON.stringify({ id, isActive: true, ...body }));
const read = (type, id) => JSON.parse(readFileSync(join(records, `workstreams-${type}`, `${id}.json`), "utf8"));
const events = (id) => readFileSync(join(records, "workstreams-order", id, "events.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
const status = (n) => read("order", `52-O${n}`).status;
const gitconfig = (login) => { const file = join(root, `gitconfig-${login}`); writeFileSync(file, `[user]\n\temail = ${login}@example.com\n`); return { GIT_CONFIG_GLOBAL: file }; };
const as = (login) => (...args) => cli(root, ["workstream", ...args], gitconfig(login));
const ana = as("ana"), bo = as("bo");

put("workstream", "52", { subject: "y", owner: "ana", status: "OPEN" });
const decision = (id, title) => put("decision", id, { workstreamId: "52", kind: "QUESTION", status: "ANSWERED", title, words: title, answer: title, decider: null, raisedBy: "ana", deliverableIds: [], raisedAt: null, decidedAt: null, noWork: null, replacesIds: null });
decision("1", "sort the list by name");
decision("2", "show ten in a page");
put("change", "1", { workstreamId: "52", words: "the list", status: "RUNNING", decisionIds: ["1", "2"], deliverableIds: [], isFix: false });
put("change", "2", { workstreamId: "52", words: "the page size", status: "RUNNING", decisionIds: ["2"], deliverableIds: [], isFix: false });
const step = (kind, decisionId = null, state = "TODO") => ({ kind, text: `${kind} ${decisionId ?? ""}`, status: state, decisionId, by: null, at: null, proof: null, found: null, lens: null });
const order = (n, repo, over = {}) => put("order", `52-O${n}`, { changeId: "1", order: n, title: `o${n}`, repo, runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [step("WRITE"), step("REVIEW"), step("LAND")], ledger: [], brief: null, report: null, patch: null, ...over });
const until = new Date(Date.now() + 86_400_000).toISOString();
const running = { status: "RUNNING", runner: "ana", claimedUntil: until };
order(1, "spn-a", { ...running, steps: [step("WRITE", "1"), step("REVIEW"), step("LAND")] });
order(2, "spn-b", { dependsOn: ["52-O1"] });
order(3, "spn-c", { dependsOn: ["52-O2"] });
order(4, "spn-d", { ...running, changeId: "2", steps: [step("WRITE", "2"), step("REVIEW"), step("LAND")] });
order(5, "spn-e", { status: "LANDED", steps: [step("WRITE", "1", "DONE")] });
order(6, "spn-f", { steps: [step("WRITE", "1", "DROPPED"), step("WRITE", "2")] });
order(7, "spn-g", { ...running });

console.log("\n=== the set of a decision");
let r = ana("decision", "reach", "Q1");
const line = (n) => r.out.split("\n").find((one) => one.trim().startsWith(`52-O${n} `)) ?? "";
ok(`${R} an order with a step that carries it is listed with its state and the step`, r.code === 0 && /RUNNING · carries it in step 1 \(TODO\)/.test(line(1)), r.out);
ok(`${R} what waits on it is listed, two deep, with why`, /PLANNED · waits on 52-O1, which carries it/.test(line(2)) && /waits on 52-O2, which waits on 52-O1, which carries it/.test(line(3)), r.out);
ok(`${R} a landed order is shown as landed and needs a new order`, /LANDED/.test(line(5)) && /needs a new order/.test(line(5)), r.out);
ok(`${R} an unrelated order, and one whose step of it was dropped, are left out`, line(4) === "" && line(6) === "", r.out);
const MAY = "may be touched: its change rests on Q1, no step says how; read it";
ok(`${R} an order whose change rests on it while no step names it is on its own line, outside the count`, line(7).includes(`RUNNING · ${MAY}`) && r.out.includes("reaches 4 orders") && r.out.split(MAY).length === 2, r.out);
ok(`${R} it names the command that holds them and holds nothing`, r.out.includes("go hold 52 --decision Q1") && status(1) === "RUNNING" && status(2) === "PLANNED", r.out);
ok(`${R} red: no decision of the dataset is refused`, ana("decision", "reach", "99").code !== 0);

console.log("\n=== a replaced answer prints the set");
r = ana("decision", "add", "52", "--kind", "QUESTION", "--answered", "--words", "sort the list by date", "--replaces", "Q1");
ok(`${R} the command that replaces the answer prints what the old one reaches`, r.code === 0 && r.out.includes("Q1 reaches 4 orders") && line(3) !== "" && line(7).includes(MAY), r.out);
ok(`${R} and holds nothing by itself`, status(1) === "RUNNING" && status(2) === "PLANNED" && status(3) === "PLANNED");
const next = /\bQ(\d+)\b/.exec(r.out)[1];
r = ana("decision", "reach", `Q${next}`);
ok(`${R} the new decision reaches the orders whose steps still name the old one`, r.out.includes("reaches 4 orders"), r.out);

console.log("\n=== hold only the set");
ok(`${R} red: only the owner holds`, bo("go", "hold", "52", "--decision", "Q1").code !== 0 && status(1) === "RUNNING");
r = ana("go", "hold", "52", "--decision", "Q1");
ok(`${R} the running and the waiting orders of the set are held`, r.code === 0 && [1, 2, 3].every((n) => status(n) === "HELD"), r.out);
ok(`${R} the one that may be touched is named and not held`, line(7).includes(MAY) && status(7) === "RUNNING", r.out);
ok(`${R} the others go on, and the landed one stays landed`, status(4) === "RUNNING" && status(6) === "PLANNED" && status(5) === "LANDED", r.out);
ok(`${R} the reason names the decision, and the running one ends at its next commit`, events("52-O1").some((one) => one.what === "hold" && one.decision === "1" && one.reason.startsWith("Q1")) && /52-O1 · was RUNNING.*next commit/.test(r.out), r.out);
r = ana("order", "claim", "52-O2");
ok(`${R} red: a held order is not claimed round the check`, r.code !== 0 && r.out.includes("go resume 52 --decision Q1"), r.out);
r = ana("order", "take", "52-O1", "--reason", "mine");
ok(`${R} red: nor taken`, r.code !== 0 && status(1) === "HELD", r.out);
r = ana("go", "resume", "52");
ok(`${R} a resume of the whole workstream leaves them held and says so`, [1, 2, 3].every((n) => status(n) === "HELD") && /52-O1 stays held for Q1/.test(r.out), r.out);

console.log("\n=== resume waits for the plan's check");
r = ana("go", "resume", "52", "--decision", "Q1");
ok(`${R} red: refused while no order carries the new decision`, r.code === 1 && r.out.includes(`Q${next} is answered and no order carries it`) && status(1) === "HELD", r.out);
ok(`${R} red: and while an open step still carries the old one`, r.out.includes("step 1 of 52-O1 still carries Q1"), r.out);
r = ana("order", "step", "drop", "52-O1", "1", "--reason", "sorted by date now");
ok(`${R} the old line is dropped on the held order`, r.code === 0, r.out);
r = ana("order", "step", "add", "52-O1", "--words", "sort the list by date", "--decision", `Q${next}`);
ok(`${R} the new line goes on the same order, whose change then rests on the new decision too`, r.code === 0 && read("change", "1").decisionIds.includes(next), r.out);
r = ana("go", "hold", "52", "--decision", "Q2");
ok(`${R} a second decision holds only its own orders`, r.code === 0 && status(4) === "HELD" && status(6) === "HELD", r.out);
r = ana("go", "resume", "52", "--decision", `Q${next}`);
ok(`${R} allowed once the check passes: the plan is printed, the running one runs and the others are planned again`, r.code === 0 && /wave 1/.test(r.out) && status(1) === "RUNNING" && status(2) === "PLANNED" && status(3) === "PLANNED", r.out);
ok(`${R} what another decision holds stays held`, status(4) === "HELD" && status(6) === "HELD");

console.log("\n=== an order held for two decisions");
order(4, "spn-d", { ...running, steps: [step("WRITE", "2"), step("WRITE", next), step("REVIEW"), step("LAND")] });
ana("go", "hold", "52", "--decision", "Q2");
ana("go", "hold", "52", "--decision", `Q${next}`);
r = ana("go", "resume", "52", "--decision", "Q2");
ok(`${R} it stays held until both are resumed`, status(4) === "HELD" && r.out.includes(`still held for Q${next}`), r.out);
r = ana("go", "resume", "52", "--decision", `Q${next}`);
ok(`${R} and runs after the second`, status(4) === "RUNNING", r.out);

console.log("\n=== a question that replaces an answered one");
r = ana("decision", "raise", "52", "--kind", "QUESTION", "--title", "How many in a page", "--words", "ten is few on a wide screen", "--replaces", "Q2");
ok(`${R} raising it prints the set of the old answer`, r.code === 0 && r.out.includes("Q2 reaches"), r.out);
const asked = /\bQ(\d+) · QUESTION OPEN/.exec(r.out)?.[1];
r = ana("decision", "answer", asked, "--words", "twenty in a page");
ok(`${R} and so does answering it`, r.code === 0 && r.out.includes("Q2 reaches"), r.out);
decision("40", "a"); decision("41", "b");
r = ana("decision", "drop", "Q40", "--words", "b instead", "--by", "Q41");
ok(`${R} an answered decision no step carries reaches no order`, r.code === 0 && r.out.includes("Q40 reaches no order"), r.out);

console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
