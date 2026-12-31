// `workstream order` — the claim, the patch entries, the steps and the usage lines of an order of a DOMAINS workstream, written to the workstreams dataset.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { branchRepo, workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";
import { datasetWorkReadings, machineWorkReadings, datasetDeliveryRows } from "../../../../../src/scripts/lib/usage-rows.ts";
import { changeStatusAfter } from "../../../../../src/scripts/lib/record-lifecycle.ts";
import { stepReopen, claim, take, entryFaults, stepDone, usageLines, freshUsage, readUsage, allUsage, claimantFault, trailersFault, usageFile, briefText, briefFault, foldReport, stepDrop } from "../../../../../src/scripts/lib/order-records.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const step = (kind) => ({ text: kind, kind, status: "TODO", by: null, at: null, proof: null });
const base = { id: "51-x-O1", isActive: true, changeId: "51-x-C1", order: 1, title: "t", repo: "r", runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [step("WRITE"), step("REVIEW"), step("LAND")], ledger: [], brief: null, report: null };
const now = new Date("2026-12-28T10:00:00Z");

console.log("\n=== entries name their form and why");
ok("[MKT.SCRIPTS.755] red: an entry with no kind is refused", entryFaults({ formReason: "x" }).length > 0);
ok("[MKT.SCRIPTS.755] red: an entry with no formReason is refused", entryFaults({ kind: "GENERATE", command: "c" }).some((f) => /formReason/.test(f)));
ok("[MKT.SCRIPTS.755] red: a TRANSFORM with no dry-run report is refused", entryFaults({ kind: "TRANSFORM", formReason: "x", script: "s.mjs", scope: "a", inputs: ["i"] }).some((f) => /dryRunReport/.test(f)));
ok("[MKT.SCRIPTS.755] red: a field of another kind is refused", entryFaults({ kind: "WRITTEN", formReason: "x", repo: "r", path: "p", branch: "feat/051-x", baseCommit: "abcdef1", headCommit: "abcdef2", script: "s.mjs" }).some((f) => /leaves out `branch`/.test(f)));
ok("[MKT.SCRIPTS.755] green: a PLANNED entry with its fields stands", entryFaults({ kind: "PLANNED", formReason: "one file", repo: "r", path: "p", operation: "MODIFY", reason: "why" }).length === 0);

ok("[MKT.SCRIPTS.755] green: a PLANNED entry names its deliverable, and no other kind does", entryFaults({ kind: "PLANNED", formReason: "x", repo: "r", path: "p", operation: "MODIFY", reason: "why", deliverableId: "3" }).length === 0
  && entryFaults({ kind: "GENERATE", formReason: "x", command: "c", deliverableId: "3" }).some((f) => /deliverableId/.test(f)));

console.log("\n=== a claim holds three days and is taken with a reason");
const held = claim(base, "ana", now).order;
ok("[MKT.SCRIPTS.756] green: a claim sets the runner for three days and starts the order", held.runner === "ana" && held.status === "RUNNING" && held.claimedUntil === "2026-12-31T10:00:00.000Z");
ok("[MKT.SCRIPTS.756] red: another's claim that holds refuses a second claim", "fault" in claim(held, "bo", now));
ok("[MKT.SCRIPTS.756] red: a take with no reason is refused", "fault" in take(held, "bo", now, ""));
ok("[MKT.SCRIPTS.756] green: a take with a reason moves the order", take(held, "bo", now, "ana is away").order.runner === "bo");

console.log("\n=== a done step opens again with a reason");
{
  const done = (kind) => ({ ...step(kind), status: "DONE", by: "ana", at: "2026-12-30T00:00:00Z", proof: "ran it", found: "green" });
  const order = { ...base, status: "RUNNING", steps: [done("WRITE"), done("REVIEW"), step("LAND")] };
  const again = stepReopen(order, 1, "the file moved");
  ok("[MKT.SCRIPTS.757] green: a done step is open again, and a done review after it with it", again.order.steps[0].status === "TODO" && again.order.steps[1].status === "TODO" && again.order.steps[0].proof === null && again.reopened.join() === "1,2");
  ok("[MKT.SCRIPTS.757] red: with no reason, on an open step or on a landed order it is refused", "fault" in stepReopen(order, 1, " ") && "fault" in stepReopen(order, 3, "x") && "fault" in stepReopen({ ...order, status: "LANDED" }, 1, "x"));
}

console.log("\n=== only the claimant writes");
ok("[MKT.SCRIPTS.756] red: an order nobody claimed takes no write", /claim it first/.test(claimantFault(base, "ana") ?? ""));
ok("[MKT.SCRIPTS.756] red: another's order takes no write without a take", /order take/.test(claimantFault(held, "bo") ?? ""));
ok("[MKT.SCRIPTS.756] green: the claimant writes", claimantFault(held, "ana") === null);

console.log("\n=== REVIEW before LAND");
const done = { proof: "read the branch", found: "nothing wrong", by: "ana", at: "2026-12-28T10:00:00Z" };
const wrote = stepDone(held, 1, done).order;
ok("[MKT.SCRIPTS.757] red: LAND with REVIEW undone is refused", /REVIEW/.test(stepDone(wrote, 3, { ...done, merge: "abcdef1" }).fault ?? ""));
const unformed = { ...wrote, patch: [{ kind: "GENERATE", formReason: "" }] };
ok("[MKT.SCRIPTS.757] red: REVIEW refuses an entry with no form reason", /no kind or no/.test(stepDone(unformed, 2, { ...done, lens: "qa" }).fault ?? ""));
ok("[MKT.SCRIPTS.757] red: REVIEW refuses an entry still PLANNED", /still PLANNED/.test(stepDone({ ...wrote, patch: [{ kind: "PLANNED", formReason: "x" }] }, 2, { ...done, lens: "qa" }).fault ?? ""));
const commits = { branch: "feat/051-x", base: "abcdef1", head: "abcdef2" };
const reviewed = stepDone(wrote, 2, { ...done, ...commits, by: "bo", lens: "qa" }).order;
ok("[RULE.DEVEX.WORKSPACE.812] red: a review by the order's holder is refused", /did not do the work/.test(stepDone(wrote, 2, { ...done, lens: "qa" }).fault ?? ""));
ok("[MKT.SCRIPTS.757] green: REVIEW records the review", reviewed.steps[1].lens === "QA" && reviewed.steps[1].found === "nothing wrong" && reviewed.review === undefined);
ok("[MKT.SCRIPTS.757] red: LAND refuses a merge commit whose message is unread", /message/.test(stepDone(reviewed, 3, { ...done, merge: "abcdef1" }).fault ?? ""));
ok("[MKT.SCRIPTS.757] red: LAND refuses a merge commit with no Order trailer", /Order: 51-x-O1/.test(stepDone(reviewed, 3, { ...done, merge: "abcdef1", message: "merge\n\nChange: 51-x-C1\n" }).fault ?? ""));
ok("[MKT.SCRIPTS.757] red: LAND refuses a merge commit with no Change trailer", /Change: 51-x-C1/.test(trailersFault(reviewed, "merge\n\nOrder: 51-x-O1\n") ?? ""));
const landed = stepDone(reviewed, 3, { ...done, merge: "abcdef1", message: "merge\n\nChange: 51-x-C1\nOrder: 51-x-O1\n" }).order;
ok("[MKT.SCRIPTS.757] green: LAND after REVIEW records the merge and lands the order", landed.status === "LANDED" && landed.mergeCommit === "abcdef1");

const early = { ...reviewed, steps: [{ ...step("WRITE") }, reviewed.steps[1], { ...step("LAND"), status: "DONE" }] };
ok("[MKT.SCRIPTS.757] green: dropping the last open step of a merged order lands it", stepDrop(early, 1, "not needed", "ana", done.at).order?.status === "LANDED");
const bare = { ...held, steps: [step("WRITE")] };
ok("[MKT.SCRIPTS.757] red: an order with no review recorded is never LANDED, though every step is done", /no review recorded/.test(stepDone(bare, 1, done).fault ?? "") && /no review recorded/.test(stepDrop(bare, 1, "x", "ana", done.at).fault ?? ""));

console.log("\n=== a change follows its orders");
const asked = { id: "51-x-C1", status: "PLANNED" };
const sibling = { ...base, id: "51-x-O2", status: "RUNNING" };
ok("[MKT.SCRIPTS.757] green: a change is RUNNING from the first claim", changeStatusAfter(asked, [base], held) === "RUNNING");
ok("[MKT.SCRIPTS.757] red: a change is not LANDED while an order of it has an open step", changeStatusAfter({ ...asked, status: "RUNNING" }, [held, sibling], landed) === null);
ok("[MKT.SCRIPTS.757] green: a change is LANDED once every order of it not stopped has landed", changeStatusAfter({ ...asked, status: "RUNNING" }, [held, { ...sibling, status: "STOPPED" }], landed) === "LANDED");
ok("[MKT.SCRIPTS.757] red: a shipped change is never moved", changeStatusAfter({ ...asked, status: "SHIPPED" }, [], landed) === null);

console.log("\n=== usage lines are appended once, for finished days, in the login's part of the usage log");
// The lines a login is still owed, written to its part as the dataset command appends them.
const appendUsage = (records, login, lines, before) => {
  const fresh = freshUsage(readUsage(usageFile(records, login)), lines, before);
  mkdirSync(join(records, "workstreams-usage"), { recursive: true });
  appendFileSync(usageFile(records, login), fresh.map((one) => `${JSON.stringify(one)}\n`).join(""));
  return fresh;
};
const line = (at, stage, agent, model = null) => ({ at, stage, agent, ms: 1_800_000, input: 10, cacheWrite: 5, output: 7, model });
const dayOf = (at) => at.slice(0, 10);
const rolled = usageLines([line("2026-12-27T01:00:00Z", "build", null), line("2026-12-27T02:00:00Z", "build", "h1"), line("2026-12-28T02:00:00Z", null, null)], "ana", "IDEATE", dayOf);
ok("[MKT.SCRIPTS.758] green: lines roll up by day and stage with hours, tokens and helper runs", rolled.length === 2 && rolled[0].agentMinutes === 60 && rolled[0].tokensIn === 30 && rolled[0].tokensOut === 14 && rolled[0].helperRuns === 1
  && rolled[1].stage === "IDEATE", JSON.stringify(rolled));
ok("[MKT.SCRIPTS.758] green: a line holds the contract's fields and no other, and an unpriced model's cost is a number, never null",
  rolled.every((one) => Object.keys(one).sort().join() === "agentMinutes,cost,day,deliverableId,helperRuns,login,orderId,stage,tokensIn,tokensOut,unpricedTurns,workstreamId") && rolled[0].cost.amount === 0 && rolled[0].cost.currencyCode === "USD", JSON.stringify(rolled[0]));
const owned = (at, ws, part, model) => ({ ...line(at, "build", null, model), workstream: ws, part });
const split = usageLines([owned("2026-12-27T01:00:00Z", "42", "42-x-O1", null), owned("2026-12-27T02:00:00Z", "42", "42-x-O1", null), owned("2026-12-27T03:00:00Z", "42", null, null), owned("2026-12-27T04:00:00Z", "7", null, null), owned("2026-12-27T05:00:00Z", "7", "12", null)], "ana", "IDEATE", dayOf);
ok("[MKT.SCRIPTS.758] green: a day is a line for each workstream (its digit-string id), deliverable and order, with the unpriced turns counted",
  split.length === 4 && split.some((one) => one.workstreamId === "42" && one.orderId === "42-x-O1" && one.unpricedTurns === 2 && one.cost.amount === 0) && split.some((one) => one.workstreamId === "42" && one.orderId === null) && split.some((one) => one.workstreamId === "7" && one.deliverableId === null) && split.some((one) => one.workstreamId === "7" && one.deliverableId === "12"), JSON.stringify(split));
const splitRoot = workspace("order-usage-split");
const splitRecords = join(splitRoot, "data", "records");
mkdirSync(splitRecords, { recursive: true });
writeFileSync(join(splitRoot, "data", "definitions.json"), "[]");
appendUsage(splitRecords, "ana", split, "2026-12-28");
ok("[MKT.SCRIPTS.758] green: a second append of the same split adds nothing", appendUsage(splitRecords, "ana", split, "2026-12-28").length === 0 && readUsage(usageFile(splitRecords, "ana")).length === 4);
const olderRoot = workspace("order-usage-older");
const olderRecords = join(olderRoot, "data", "records");
mkdirSync(join(olderRecords, "workstreams-usage"), { recursive: true });
writeFileSync(join(olderRoot, "data", "definitions.json"), "[]");
const whole = { day: "2026-12-27", login: "ana", stage: "BUILD", agentMinutes: 120, tokensIn: 60, tokensOut: 28, cost: { amount: 0, currencyCode: "USD" }, helperRuns: 0 };
writeFileSync(usageFile(olderRecords, "ana"), `${JSON.stringify(whole)}\n`);
ok("[MKT.SCRIPTS.758] green: a day written before 30.0.1 is not counted again under its workstream", appendUsage(olderRecords, "ana", usageLines([owned("2026-12-27T01:00:00Z", "42", "42-x-O1", null), owned("2026-12-27T02:00:00Z", "42", "42-x-O1", null), owned("2026-12-27T03:00:00Z", "42", "42-x-O1", null), owned("2026-12-27T04:00:00Z", "42", "42-x-O1", null)], "ana", "IDEATE", dayOf), "2026-12-28").length === 0);
const datasetRoot = workspace("order-usage");
const records0 = join(datasetRoot, "data", "records");
mkdirSync(records0, { recursive: true });
writeFileSync(join(datasetRoot, "data", "definitions.json"), "[]");
const first = appendUsage(records0, "ana", rolled, "2026-12-28");
const again = appendUsage(records0, "ana", rolled, "2026-12-28");
ok("[MKT.SCRIPTS.758] green: today is not appended and a second append adds nothing", first.length === 1 && again.length === 0 && readUsage(usageFile(records0, "ana")).length === 1);
const outside = usageLines([{ ...line("2026-12-27T05:00:00Z", "build", null), workstream: "042-old", part: null }], "ana", "IDEATE", dayOf);
const mixed = usageLines([{ ...line("2026-12-27T05:00:00Z", "build", null), workstream: "042-old", part: null }, owned("2026-12-27T06:00:00Z", "55", null, null)], "ana", "IDEATE", dayOf);
ok("[MKT.SCRIPTS.758] green: a line of work outside a workstream stands beside a workstream's of the same day and stage, and neither is counted twice",
  outside[0].workstreamId === null && freshUsage(outside, mixed, "2026-12-28").length === 1 && freshUsage(outside, mixed, "2026-12-28")[0].workstreamId === "55" && freshUsage(mixed, mixed, "2026-12-28").length === 0);
const grown = usageLines([line("2026-12-27T01:00:00Z", "build", null), line("2026-12-27T02:00:00Z", "build", "h1"), line("2026-12-27T23:00:00Z", "build", null)], "ana", "IDEATE", dayOf);
const more = appendUsage(records0, "ana", grown, "2026-12-28");
ok("[MKT.SCRIPTS.758] green: a turn that arrives after its day was written is appended as the difference", more.length === 1 && more[0].agentMinutes === 30 && allUsage(records0).reduce((sum, one) => sum + one.agentMinutes, 0) === 90, JSON.stringify(more));

console.log("\n=== the command writes the dataset");
{
  const root = workspace("order-cli", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  mkdirSync(join(records, "workstreams-order"), { recursive: true });
  writeFileSync(join(records, "workstreams-order", "51-x-O1.json"), JSON.stringify(base));
  const gitconfig = join(root, "gitconfig");
  writeFileSync(gitconfig, "[user]\n\temail = ana@example.com\n");
  const run = (...args) => cli(root, ["workstream", "order", ...args], { GIT_CONFIG_GLOBAL: gitconfig });
  const read = () => JSON.parse(readFileSync(join(records, "workstreams-order", "51-x-O1.json"), "utf8"));
  const claimed = run("claim", "51-x-O1");
  ok("[MKT.SCRIPTS.756] green: claim writes the runner and an event line", claimed.code === 0 && read().runner === "ana" && existsSync(join(records, "workstreams-order", "51-x-O1", "events.jsonl")), claimed.out);
  const refused = run("entry", "add", "51-x-O1", "--kind", "GENERATE", "--command", "build");
  ok("[MKT.SCRIPTS.755] red: entry add with no form reason is refused and writes nothing", refused.code !== 0 && /formReason/.test(refused.out) && !read().patch, refused.out);
  const added = run("entry", "add", "51-x-O1", "--kind", "GENERATE", "--command", "build", "--form-reason", "generated");
  ok("[MKT.SCRIPTS.755] green: entry add writes the entry", added.code === 0 && read().patch.length === 1, added.out);
  const early = run("step", "done", "51-x-O1", "3", "--proof", "merged the branch", "--found", "trailers both there", "--merge", "abcdef1");
  ok("[MKT.SCRIPTS.757] red: step done on LAND with REVIEW undone is refused", early.code !== 0 && /REVIEW/.test(early.out), early.out);
  ok("[MKT.SCRIPTS.757] green: step done on WRITE is recorded", run("step", "done", "51-x-O1", "1", "--proof", "wrote and read it", "--found", "nothing wrong").code === 0 && read().steps[0].status === "DONE");

  const report = join(root, "report.md");
  writeFileSync(report, "---\npart: \"51-x-O1\"\noutcome: \"landed\"\nproof: \"unit green\"\ncommits: [\"abcdef1\"]\nfollowUps: []\nunnamed: [\"the Offers construct\"]\n---\n# Report\n");
  const noBrief = run("report", "write", "51-x-O1", report);
  ok("[MKT.SCRIPTS.764] red: a report folds only into an order that sent a brief", noBrief.code !== 0 && /no brief/.test(noBrief.out) && !read().report, noBrief.out);
  const bare = run("brief", "51-x-O1", "--model", "sonnet");
  ok("[MKT.SCRIPTS.764] red: a brief with no limits is refused and writes nothing", bare.code !== 0 && /--limits/.test(bare.out) && !read().brief, bare.out);
  const badModel = run("brief", "51-x-O1", "--model", "gpt", "--limits", "this repo only");
  ok("[MKT.SCRIPTS.764] red: a brief names a model of the set", badModel.code !== 0 && /--model/.test(badModel.out), badModel.out);
  const briefed = run("brief", "51-x-O1", "--model", "sonnet", "--limits", "this repo only; stop at 150k context");
  const text = readFileSync(join(records, "workstreams-order", "51-x-O1", "brief.md"), "utf8");
  ok("[RULE.DEVEX.WORKSPACE.262] the brief says where a helper's scratch stays and what must outlive the work", /scratch folder, outside every repository, and is never committed/.test(text) && /goes into this report or the order's patch/.test(text), text);
  ok("[MKT.SCRIPTS.764] green: the brief names the steps, the patch entries with their form and the limits", briefed.code === 0 && read().brief === "file:brief.md" && /WRITE/.test(text) && /GENERATE · `build` · form: generated/.test(text) && /stop at 150k/.test(text), briefed.out + text);
  const folded = run("report", "write", "51-x-O1", report);
  ok("[MKT.SCRIPTS.764] green: the report folds into the order, its commits join the ledger and its unnamed list is shown", folded.code === 0 && read().report === "file:report.md" && read().ledger.some((l) => l.commit === "abcdef1") && /the Offers construct/.test(folded.out), folded.out);
  const ws = (...args) => cli(root, ["workstream", "report", "write", ...args], { GIT_CONFIG_GLOBAL: gitconfig });
  const own = join(records, "workstreams-order", "51-x-O1", "report.md");
  writeFileSync(own, "---\npart: \"51-x-O1\"\noutcome: \"landed\"\nproof: \"unit green\"\ncommits: [\"abcdef2\"]\n---\n");
  const byId = ws("51-x-O1");
  ok("[RULE.DEVEX.WORKSPACE.262] `report write` with an order id folds the report held in the order's own folder", byId.code === 0 && read().ledger.some((l) => l.commit === "abcdef2"), byId.out);
  writeFileSync(own, "---\npart: \"51-x-O1\"\noutcome: \"landed\"\nproof: \"unit green\"\ncommits: [\"abcdef3\"]\n---\n");
  const byPath = ws(own);
  ok("[RULE.DEVEX.WORKSPACE.262] `report write` with a file of the order's folder folds it into that order", byPath.code === 0 && read().ledger.some((l) => l.commit === "abcdef3"), byPath.out);
  writeFileSync(report, "---\npart: \"51-x-O1\"\n---\n");
  ok("[MKT.SCRIPTS.764] red: a report with no outcome or proof is refused", run("report", "write", "51-x-O1", report).code !== 0);
}
ok("[MKT.SCRIPTS.764] green: a landed order takes no brief", /landed/.test(briefFault(landed, { model: "sonnet", limits: "x" }) ?? ""));
ok("[MKT.SCRIPTS.764] green: a pure report fold needs the brief, an outcome and a proof", "fault" in foldReport(base, { outcome: "landed", proof: "p" }) && "fault" in foldReport({ ...base, brief: "b" }, { outcome: "landed" }) && !("fault" in foldReport({ ...base, brief: "b" }, { outcome: "landed", proof: "p" })));
ok("[MKT.SCRIPTS.764] green: the brief text carries the order's title and repository", /51-x-O1/.test(briefText(base, { model: "haiku", limits: "l" })) && /`r`/.test(briefText(base, { model: "haiku", limits: "l" })));

console.log("\n=== an order reads each file's row");
{
  const root = workspace("order-rows", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  mkdirSync(join(records, "workstreams-order"), { recursive: true });
  writeFileSync(join(records, "workstreams-order", "51-x-O1.json"), JSON.stringify(base));
  const gitconfig = join(root, "gitconfig");
  writeFileSync(gitconfig, "[user]\n\temail = ana@example.com\n");
  const run = (...args) => cli(root, ["workstream", "order", ...args], { GIT_CONFIG_GLOBAL: gitconfig });
  const read = () => JSON.parse(readFileSync(join(records, "workstreams-order", "51-x-O1.json"), "utf8"));
  run("claim", "51-x-O1");
  const PAGE = "packages/module-web-ord-ts/src/entry/ui/pages/OrderListPage.tsx";
  const repo = branchRepo(root, base.repo);
  const head = repo.commit([PAGE]);
  const added = run("entry", "add", "51-x-O1", "--kind", "WRITTEN", "--repo", "shop", "--path", PAGE, "--form-reason", "one page");
  console.log(added.out);
  ok("[RULE.DEVEX.AGENT.254] entry add prints the file's kind, its reader and a companion the order does not hold", added.code === 0 && /kind · web-module-page · checks: /.test(added.out) && /goes with, not in this order: .*test-spec/.test(added.out), added.out);
  run("brief", "51-x-O1", "--model", "sonnet", "--limits", "this repo only");
  const brief = readFileSync(join(records, "workstreams-order", "51-x-O1", "brief.md"), "utf8");
  console.log(brief);
  ok("[RULE.DEVEX.AGENT.254] the brief carries the file's row and the questions", /## Files and their rows/.test(brief) && /OrderListPage\.tsx`: web-module-page/.test(brief) && /- words: do its words suit their reader\?/.test(brief), brief);
  // The docs step stands before the code review, so the review is step 3 here.
  const review = ["step", "done", "51-x-O1", "3", "--proof", "read every file", "--lens", "qa", "--by", "spn-change-reviewer", "--found", "one finding"];
  const none = run(...review);
  ok("[RULE.DEVEX.AGENT.254] red: a REVIEW step with no answers is refused and shows the form", none.code !== 0 && /--review/.test(none.out) && /## shop:/.test(none.out) && read().steps[2].status === "TODO", none.out);
  const file = join(root, "review.md");
  writeFileSync(file, `## shop:${PAGE}\n- place: ok\n- rules: ok\n- words: "Entity persisted" speaks to a builder\n- related: n/a\n`);
  const open = run(...review, "--review", file);
  console.log(open.out);
  ok("[RULE.DEVEX.AGENT.254] red: a finding with no answer keeps the step open", open.code !== 0 && /finding with no answer/.test(open.out) && read().steps[2].status === "TODO", open.out);
  writeFileSync(file, `## shop:${PAGE}\n- place: ok\n- rules: ok\n- words: "Entity persisted" speaks to a builder → now "Order saved"\n- related: n/a\n`);
  const commits = ["--branch", "feat/051-x", "--base", repo.base, "--head", head];
  const early = run(...review, "--review", file, ...commits);
  ok("[RULE.DEVEX.AGENT.258] red: the review is refused while a pass of the branch's files is TODO", early.code !== 0 && /still owed/.test(early.out) && /pass · /.test(early.out) && read().steps[2].status === "TODO", early.out);
  read().steps.forEach((step, i) => { if (step.text.startsWith("pass · ")) run("step", "drop", "51-x-O1", String(i + 1), "--reason", "not built in this order"); });
  const done = run(...review, "--review", file, ...commits);
  ok("[RULE.DEVEX.AGENT.254] green: answered findings close the step and stay in the review's result", done.code === 0 && read().steps[2].status === "DONE" && /Order saved/.test(read().steps[2].found), done.out + JSON.stringify(read().steps[2]));
}

console.log("\n=== the readings come from the shared records");
{
  const root = workspace("order-readings");
  const records = join(root, "records");
  const put = (path, body) => { mkdirSync(join(records, path, ".."), { recursive: true }); writeFileSync(join(records, path), typeof body === "string" ? body : JSON.stringify(body)); };
  const usage = (login, extra) => JSON.stringify({ day: "2026-12-20", login, stage: "BUILD", agentMinutes: 60, tokensIn: 10, tokensOut: 5, cost: { amount: 0.5, currencyCode: "USD" }, helperRuns: 0, ...extra });
  put("workstreams-usage/ana.jsonl", `${usage("ana", {})}\n`);
  put("workstreams-usage/bo.jsonl", `${usage("bo", { stage: "IDEATE", agentMinutes: 30, tokensIn: 1, tokensOut: 1, cost: { amount: 0, currencyCode: "USD" } })}\n${usage("bo", { agentMinutes: 30, cost: { amount: 0.25, currencyCode: "USD" } })}\n`);
  const readings = datasetWorkReadings(records, "2026-12-28", "ana");
  const one = (person, stage) => readings.find((r) => r.person === person && r.stage === stage);
  ok("[MKT.SCRIPTS.759] green: the other logins' days are readings of their own, naming no workstream, and the signed-in person's are left to the machine's ledger",
    readings.length === 2 && !readings.some((r) => r.person === "ana") && one("bo", "IDEATE").agentMinutes === 30 && one("bo", "BUILD").agentMinutes === 30 && one("bo", "BUILD").workstreamId === null
    && one("bo", "BUILD").id === "2026-12-20-bo-build" && one("bo", "BUILD").month === "2026-12", JSON.stringify(readings));
  ok("[MKT.SCRIPTS.759] green: a day not yet finished is no reading", datasetWorkReadings(records, "2026-12-20", null).length === 0);
  put("workstreams-usage/bo.jsonl", `${usage("bo", {})}\n${usage("bo", { cost: { amount: 0.25, currencyCode: "USD" } })}\n`);
  const summed = datasetWorkReadings(records, "2026-12-28", "ana").find((r) => r.person === "bo");
  ok("[MKT.SCRIPTS.759] green: two lines of one day and stage add into one reading", summed.agentMinutes === 120 && summed.tokens === 30 && summed.cost.amount === 0.75, JSON.stringify(summed));
  const machine = machineWorkReadings([
    { metricCode: "DVX.WORK.AGENT_MINUTES", value: 45, dimensions: { DAY: "2026-12-21", WORKSTREAM: "7", STAGE: "DESIGN" }, labels: null },
    { metricCode: "DVX.WORK.TOKENS", value: 900, dimensions: { DAY: "2026-12-21", WORKSTREAM: "7", STAGE: "DESIGN" }, labels: null },
    { metricCode: "DVX.WORK.AGENT_MINUTES", value: 9, dimensions: { DAY: "2026-12-21", WORKSTREAM: "51", STAGE: "BUILD" }, labels: null },
  ], "cy");
  ok("[MKT.SCRIPTS.759] green: this machine's ledger days are the signed-in person's readings, each with its workstream",
    machine.length === 2 && machine[0].person === "cy" && machine[0].agentMinutes === 9 && machine[1].agentMinutes === 45 && machine[1].tokens === 900 && machine[1].cost === null && machine[1].id === "2026-12-21-cy-7-design", JSON.stringify(machine));
  const cut = machineWorkReadings([
    { metricCode: "DVX.WORK.AGENT_MINUTES", value: 5, dimensions: { DAY: "2026-12-21", WORKSTREAM: "55", STAGE: "BUILD", DELIVERABLE: "3" }, labels: null },
    { metricCode: "DVX.WORK.AGENT_MINUTES", value: 7, dimensions: { DAY: "2026-12-21", WORKSTREAM: "55", STAGE: "BUILD" }, labels: null },
  ], "cy");
  ok("[MKT.SCRIPTS.759] green: this machine's days are cut by deliverable too", cut.length === 2 && cut.find((r) => r.deliverableId === "3")?.agentMinutes === 5 && cut.find((r) => r.deliverableId === null)?.agentMinutes === 7, JSON.stringify(cut));
  put("workstreams-decision/1.json", { id: "1", status: "ANSWERED", decidedAt: "2026-12-10T00:00:00Z" });
  put("workstreams-change/1.json", { id: "1", decisionIds: ["1"], foundIn: null, releaseId: "1" });
  put("workstreams-change/2.json", { id: "2", decisionIds: [], foundIn: "1" });
  put("workstreams-release/1.json", { id: "1", status: "SHIPPED", shippedAt: "2026-12-14T00:00:00Z", versions: [{ repo: "spn-x", version: "1.0.0" }] });
  const delivery = datasetDeliveryRows(records);
  ok("[MKT.SCRIPTS.759] green: lead time and a failed release come from the shipped release's records",
    delivery.find((r) => r.metricCode === "DVX.DELIVERY.LEAD_TIME")?.value === 4 && delivery.find((r) => r.metricCode === "DVX.DELIVERY.FAILED_RELEASES")?.value === 1, JSON.stringify(delivery));
}
console.log("\n=== the branch is read, so no pass is missed");
{
  const root = workspace("order-branch", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
  const records = join(root, "devex", "data", "datasets", "spn-workstreams", "records");
  mkdirSync(join(records, "workstreams-order"), { recursive: true });
  const put = (id, over = {}) => writeFileSync(join(records, "workstreams-order", `${id}.json`), JSON.stringify({ ...base, id, ...over }));
  const read = (id) => JSON.parse(readFileSync(join(records, "workstreams-order", `${id}.json`), "utf8"));
  const gitconfig = join(root, "gitconfig");
  writeFileSync(gitconfig, "[user]\n\temail = ana@example.com\n");
  const run = (...args) => cli(root, ["workstream", "order", ...args], { GIT_CONFIG_GLOBAL: gitconfig });
  const reviewAt = (id) => String(read(id).steps.findIndex((one) => one.kind === "REVIEW" && !one.text.startsWith("pass · ")) + 1);
  const review = (id, ...more) => run("step", "done", id, reviewAt(id), "--proof", "read every file", "--lens", "qa", "--by", "spn-change-reviewer", "--found", "nothing wrong", ...more);
  const passes = (id) => read(id).steps.filter((one) => one.text.startsWith("pass · "));
  const PAGE = "apps/web-www-ts/src/modules/home/entry/ui/pages/Home.tsx";
  const SERVICE = "apps/service-x-ts/src/modules/order/app/services/OrderService.ts";

  // No patch entry at all: the passes come from the branch alone.
  put("51-x-O1");
  run("claim", "51-x-O1");
  const unsaid = review("51-x-O1");
  ok("[RULE.DEVEX.AGENT.258] red: a review naming no commits and no `--no-files` is refused", unsaid.code !== 0 && /--no-files/.test(unsaid.out), unsaid.out);
  const nowhere = review("51-x-O1", "--branch", "feat/051-x", "--base", "abcdef1", "--head", "abcdef2");
  ok("[RULE.DEVEX.AGENT.258] red: a branch that cannot be read here refuses and says why", nowhere.code !== 0 && /no checkout of `r`/.test(nowhere.out), nowhere.out);
  const repo = branchRepo(root, base.repo);
  const head = repo.commit([PAGE]);
  const commits = ["--branch", "feat/051-x", "--base", repo.base, "--head", head];
  const owed = review("51-x-O1", ...commits);
  ok("[RULE.DEVEX.AGENT.258] red: the files no entry holds are named and their area's passes are added", owed.code !== 0 && owed.out.includes(`r:${PAGE}`) && passes("51-x-O1").length === 4 && read("51-x-O1").steps.find((one) => one.kind === "REVIEW").status === "TODO", owed.out);
  read("51-x-O1").steps.forEach((step, i) => { if (step.text.startsWith("pass · ")) run("step", "drop", "51-x-O1", String(i + 1), "--reason", "a test of the gate"); });
  const reviewed = review("51-x-O1", ...commits);
  ok("[RULE.DEVEX.AGENT.258] green: with the passes settled the review is recorded", reviewed.code === 0 && read("51-x-O1").headCommit === head, reviewed.out);

  // A commit after the review brings a service in: the landing reads the merge.
  repo.commit([SERVICE]);
  const merge = repo.merge("merge\n\nChange: 51-x-C1\nOrder: 51-x-O1\n");
  const at = () => String(read("51-x-O1").steps.findIndex((one) => one.kind === "LAND") + 1);
  const land = () => run("step", "done", "51-x-O1", at(), "--proof", "merged the branch", "--found", "trailers both there", "--merge", merge);
  const held = land();
  ok("[RULE.DEVEX.AGENT.258] red: the landing reads the merged branch and refuses on a pass a later commit owes", held.code !== 0 && held.out.includes(`r:${SERVICE}`) && passes("51-x-O1").length > 3, held.out);
  read("51-x-O1").steps.forEach((step, i) => { if (step.text.startsWith("pass · ") && step.status === "TODO") run("step", "drop", "51-x-O1", String(i + 1), "--reason", "a test of the gate"); });
  const landed = land();
  ok("[RULE.DEVEX.AGENT.258] green: with them settled the landing is recorded", landed.code === 0 && read("51-x-O1").mergeCommit === merge, landed.out);

  put("51-x-O2", { order: 2 });
  const early = run("claim", "51-x-O2");
  ok("[RULE.DEVEX.WORKSPACE.316] red: a second order of one repository is not claimed while the first runs, and the one that runs is named", early.code !== 0 && /51-x-O1 is running/.test(early.out), early.out);
  run("hold", "51-x-O1", "--reason", "its test step waits");
  run("claim", "51-x-O2");
  const lied = (() => { repo.commit(["notes.txt"], "write\n\nOrder: 51-x-O2\n"); return review("51-x-O2", "--no-files"); })();
  ok("[RULE.DEVEX.AGENT.258] red: an order whose commits changed files cannot say it changed none", lied.code !== 0 && /notes\.txt/.test(lied.out), lied.out);
  run("hold", "51-x-O2", "--reason", "its review was refused");
  put("51-x-O3", { order: 3 });
  const unasked = run("hold", "51-x-O3", "--reason", "not yet");
  ok("[MKT.SCRIPTS.756] red: an order nobody claimed is not held without `--unclaimed`", unasked.code !== 0 && /claim it first/.test(unasked.out), unasked.out);
  const free = run("hold", "51-x-O3", "--reason", "not yet", "--unclaimed");
  ok("[MKT.SCRIPTS.756] green: `--unclaimed` holds it without a claim", free.code === 0 && read("51-x-O3").status === "HELD" && read("51-x-O3").runner === null, free.out);
  put("51-x-O3", { order: 3 });
  run("claim", "51-x-O3");
  const none = review("51-x-O3", "--no-files");
  const landNone = run("step", "done", "51-x-O3", "3", "--proof", "checked the setting", "--found", "nothing to merge");
  ok("[RULE.DEVEX.AGENT.258] green: an order that changes no repository file says so, and lands with no merge commit", none.code === 0 && landNone.code === 0 && /changes no repository file/.test(read("51-x-O3").steps[1].found), none.out + landNone.out);
}

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
