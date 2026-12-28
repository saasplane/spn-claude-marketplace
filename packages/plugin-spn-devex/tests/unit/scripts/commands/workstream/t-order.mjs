// `workstream order` — the claim, the patch entries, the steps and the usage lines of an order of a DOMAINS workstream, written to the workstreams dataset.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../../helpers/fixture.mjs";
import { cli } from "../../../../helpers/workstream-fixture.mjs";
import { datasetWorkRows, datasetDeliveryRows, datasetWorkstreams } from "../../../../../src/scripts/lib/usage-rows.ts";
import { claim, take, entryFaults, stepDone, usageLines, appendUsage, readUsage } from "../../../../../src/scripts/lib/order-records.ts";

let failed = 0;
const ok = (label, condition, detail = "") => { if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const step = (kind) => ({ text: kind, kind, status: "TODO", by: null, at: null, proof: null });
const base = { id: "51-x-O1", isActive: true, changeId: "51-x-C1", order: 1, title: "t", repo: "r", runner: null, claimedUntil: null, status: "PLANNED", dependsOn: [], steps: [step("WRITE"), step("REVIEW"), step("LAND")], ledger: [], brief: null, report: null };
const now = new Date("2026-12-28T10:00:00Z");

console.log("\n=== entries name their form and why");
ok("[MKT.SCRIPTS.755] red: an entry with no kind is refused", entryFaults({ formReason: "x" }).length > 0);
ok("[MKT.SCRIPTS.755] red: an entry with no formReason is refused", entryFaults({ kind: "GENERATE", command: "c" }).some((f) => /formReason/.test(f)));
ok("[MKT.SCRIPTS.755] red: a TRANSFORM with no dry-run report is refused", entryFaults({ kind: "TRANSFORM", formReason: "x", script: "s.mjs", scope: "a", inputs: ["i"] }).some((f) => /dryRunReport/.test(f)));
ok("[MKT.SCRIPTS.755] green: a PLANNED entry with its fields stands", entryFaults({ kind: "PLANNED", formReason: "one file", repo: "r", path: "p", operation: "MODIFY", reason: "why" }).length === 0);

console.log("\n=== a claim holds three days and is taken with a reason");
const held = claim(base, "ana", now).order;
ok("[MKT.SCRIPTS.756] green: a claim sets the runner for three days and starts the order", held.runner === "ana" && held.status === "RUNNING" && held.claimedUntil === "2026-12-31T10:00:00.000Z");
ok("[MKT.SCRIPTS.756] red: another's claim that holds refuses a second claim", "fault" in claim(held, "bo", now));
ok("[MKT.SCRIPTS.756] red: a take with no reason is refused", "fault" in take(held, "bo", now, ""));
ok("[MKT.SCRIPTS.756] green: a take with a reason moves the order", take(held, "bo", now, "ana is away").order.runner === "bo");

console.log("\n=== REVIEW before LAND");
const done = { proof: "p", by: "ana", at: "2026-12-28T10:00:00Z" };
const wrote = stepDone(held, 1, done).order;
ok("[MKT.SCRIPTS.757] red: LAND with REVIEW undone is refused", /REVIEW/.test(stepDone(wrote, 3, { ...done, merge: "abcdef1" }).fault ?? ""));
const unformed = { ...wrote, patch: [{ kind: "GENERATE", formReason: "" }] };
ok("[MKT.SCRIPTS.757] red: REVIEW refuses an entry with no form reason", /no kind or no/.test(stepDone(unformed, 2, { ...done, lens: "qa", result: "ok" }).fault ?? ""));
ok("[MKT.SCRIPTS.757] red: REVIEW refuses an entry still PLANNED", /still PLANNED/.test(stepDone({ ...wrote, patch: [{ kind: "PLANNED", formReason: "x" }] }, 2, { ...done, lens: "qa", result: "ok" }).fault ?? ""));
const reviewed = stepDone(wrote, 2, { ...done, lens: "qa", result: "found nothing" }).order;
ok("[MKT.SCRIPTS.757] green: REVIEW records the review", reviewed.review?.lens === "qa");
const landed = stepDone(reviewed, 3, { ...done, merge: "abcdef1" }).order;
ok("[MKT.SCRIPTS.757] green: LAND after REVIEW records the merge and lands the order", landed.status === "LANDED" && landed.mergeCommit === "abcdef1");

console.log("\n=== usage lines are appended once, for finished days");
const line = (at, stage, agent) => ({ at, stage, agent, ms: 1_800_000, input: 10, cacheWrite: 5, output: 7, model: null });
const rolled = usageLines([line("2026-12-27T01:00:00Z", "build", null), line("2026-12-27T02:00:00Z", "build", "h1"), line("2026-12-28T02:00:00Z", null, null)], "ana", "IDEATE", (at) => at.slice(0, 10));
ok("[MKT.SCRIPTS.758] green: lines roll up by day and stage with hours, tokens and helper runs", rolled.length === 2 && rolled[0].agentHours === 1 && rolled[0].tokensIn === 30 && rolled[0].tokensOut === 14 && rolled[0].helperRuns === 1 && rolled[0].cost === null && rolled[1].stage === "IDEATE");
const file = join(workspace("order-usage"), "usage.jsonl");
const first = appendUsage(file, rolled, "2026-12-28");
const again = appendUsage(file, rolled, "2026-12-28");
ok("[MKT.SCRIPTS.758] green: today is not appended and a second append adds nothing", first.length === 1 && again.length === 0 && readUsage(file).length === 1);

console.log("\n=== the command writes the dataset");
{
  const root = workspace("order-cli", { "devex/sprepo.json": JSON.stringify({ type: "DEVEX" }) });
  const records = join(root, "devex", "data", "datasets", "saasplane-workstreams", "records");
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
  const early = run("step", "done", "51-x-O1", "3", "--proof", "p", "--merge", "abcdef1");
  ok("[MKT.SCRIPTS.757] red: step done on LAND with REVIEW undone is refused", early.code !== 0 && /REVIEW/.test(early.out), early.out);
  ok("[MKT.SCRIPTS.757] green: step done on WRITE is recorded", run("step", "done", "51-x-O1", "1", "--proof", "p").code === 0 && read().steps[0].status === "DONE");
}

console.log("\n=== the readings come from the shared records");
{
  const root = workspace("order-readings");
  const records = join(root, "records");
  const put = (path, body) => { mkdirSync(join(records, path, ".."), { recursive: true }); writeFileSync(join(records, path), typeof body === "string" ? body : JSON.stringify(body)); };
  put("workstreams-workstream/51-x.json", {});
  put("workstreams-order/51-x-O1/usage.jsonl", `${JSON.stringify({ day: "2026-12-20", login: "ana", stage: "BUILD", agentHours: 1, tokensIn: 10, tokensOut: 5, cost: 0.5, helperRuns: 0 })}\n`);
  put("workstreams-workstream/51-x/usage.jsonl", `${JSON.stringify({ day: "2026-12-20", login: "bo", stage: "IDEATE", agentHours: 0.5, tokensIn: 1, tokensOut: 1, cost: null, helperRuns: 0 })}\n`);
  const rows = datasetWorkRows(records);
  const minutes = (stage) => rows.find((r) => r.metricCode === "DVX.WORK.AGENT_MINUTES" && r.dimensions.STAGE === stage)?.value;
  ok("[MKT.SCRIPTS.759] green: the order's and the workstream's usage sum by day, workstream and stage", minutes("BUILD") === 60 && minutes("IDEATE") === 30 && datasetWorkstreams(records).has("51"));
  put("workstreams-decision/D1.json", { id: "D1", status: "DECIDED", at: "2026-12-10T00:00:00Z" });
  put("workstreams-change/C1.json", { id: "C1", decisionIds: ["D1"], foundIn: null });
  put("workstreams-change/C2.json", { id: "C2", decisionIds: [], foundIn: "R1" });
  put("workstreams-release/R1.json", { id: "R1", status: "SHIPPED", shippedAt: "2026-12-14T00:00:00Z", changeIds: ["C1"], versions: [{ repo: "spn-x", version: "1.0.0" }] });
  const delivery = datasetDeliveryRows(records);
  ok("[MKT.SCRIPTS.759] green: lead time and a failed release come from the shipped release's records",
    delivery.find((r) => r.metricCode === "DVX.DELIVERY.LEAD_TIME")?.value === 4 && delivery.find((r) => r.metricCode === "DVX.DELIVERY.FAILED_RELEASES")?.value === 1, JSON.stringify(delivery));
}
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
