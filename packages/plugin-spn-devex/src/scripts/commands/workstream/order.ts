// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream order add <change-id> --repo <repo> [--title "…"] [--summary "…"] [--after <order-id>,…]
//   spn-devex workstream order claim|take|hold|stop <order-id> …
//   spn-devex workstream order after <order-id> --on <order-id>,…|none --words "…"
//   spn-devex workstream order entry add <order-id> --kind PLANNED|WRITTEN|TRANSFORM|GENERATE --form-reason "…" …
//   spn-devex workstream order step add <order-id> --words "…" --decision <id> [--kind WRITE|GENERATE|TEST|PROVE]
//   spn-devex workstream order step done|drop <order-id> <n> --proof "…"   (a REVIEW step also takes --review <file>, the answers for each file)
//   spn-devex workstream order brief <order-id> --model <model> --limits "…"
//   spn-devex workstream order report write <order-id> <report.md>
//   spn-devex workstream order usage
//
// The only writer of an order, its claim, steps, patch entries and review, and of the login's part of the usage log. Records are the files of
// the `spn-workstreams` dataset in the devex repository; each write appends a line of `by` and `at` to the order's `events.jsonl`. Each approved line of a decision is a step
// of the order that carries it out, with its words and its decision (RULE.DEVEX.WORKSPACE.811). An entry that names a file is matched to the file's row (RULE.DEVEX.AGENT.254). An order's change follows it:
// RUNNING from the first claim, and LANDED once every order of it has landed, which an open step or a missing review refuses.

import { splitLine, splitOf } from "./close.ts";
import { recordCommandTimings } from "../../lib/command-timing.ts";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { type Action, UsageFault, VALUE, FLAG, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { linesFault } from "../../checks/workstream-shape.ts";
import { readLines } from "../../lib/cost.ts";
import { currentPerson, peopleOf } from "../../lib/person.ts";
import { readFileSync } from "node:fs";
import { workspaceOf } from "../../lib/workstream.ts";
import { shareWhenDone } from "../../lib/record-share.ts";
import { standOnBranch } from "../../lib/record-branch.ts";
import { moveChange, releasePlan, writeBrief } from "../../lib/record-lifecycle.ts";
import { waitFault } from "../../lib/todo-list.ts";
import { passTexts, docsFault, docsNamed, isDocsPass, rowOfFile, rowsOfFiles } from "../../lib/domain-table.ts";
import { foundFault, proofFault } from "../../lib/step-proof.ts";
import { CHALLENGE_TEXT, challengeFault, isChallenge, owesChallenge } from "../../lib/challenge.ts";
import { agentRan } from "../../lib/agent-runs.ts";
import { mergedFiles, rangeFiles, trailerFiles } from "../../lib/branch-files.ts";
import { coreFault } from "../../lib/core-release.ts";
import { findingLines, planFindings } from "../../lib/plan-check.ts";
import { decisionHoldFault, withReplaced } from "../../lib/decision-reach.ts";
import { appendLog, listFrom, read, save, workstreamOf, decisionId, decisionName } from "../../lib/workstream-records.ts";
import { topOnBranches } from "../../lib/workstream-number.ts";
import { setOf } from "../../lib/worktree-owner.ts";
import { frontMatter } from "../../lib/front-matter.ts";
import { kindOf, kindsIn } from "../../lib/file-kinds.ts";
import { entryLines, filesOf } from "../../lib/order-kinds.ts";
import { eventWorkspace } from "../../lib/payload.ts";
import {
  type Entry, type Order, addEntry, briefFault, foldReport, claim, claimantFault, ensureUnion, orderDir, readOrder, readUsage, usageFile, freshUsage, recordsOf, stepDone, stepDrop, take, usageLines, usageStage, writeOrder, newOrder, ordersOf, stepAdd, withPasses, isCodeReview, saysNoFiles, stepReopen,
} from "../../lib/order-records.ts";

const readJsonSafe = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };

export const describe = "an order's claim, steps, patch entries and usage, written to the workstreams dataset";

const where = (): { root: string; records: string; login: string } => {
  const root = workspaceOf();
  if (!root) throw new UsageFault("runs inside a workspace.");
  const records = recordsOf(root);
  if (!records) throw new UsageFault("finds no `spn-workstreams` dataset in the devex repository beside the workspace.");
  const login = currentPerson(root);
  if (!login) throw new UsageFault("needs a login: set `git config user.email` and the workspace's `usage.recordPerson`.");
  standOnBranch(records, login);
  shareWhenDone(records, login);
  return { root, records, login };
};

const orderNamed = (records: string, id: string | undefined): Order => {
  if (!id) throw new UsageFault("needs an order id, as `<workstream>-O<n>`.");
  const order = readOrder(records, id);
  if (!order) throw new UsageFault(`finds no order \`${id}\` in the dataset.`);
  return order;
};

const saved = (records: string, order: Order, by: string, what: string, detail: Record<string, unknown> = {}, texts: { brief?: string; report?: string } = {}): "RUNNING" | "LANDED" | null => {
  const moved = moveChange(records, order, by);
  writeOrder(records, order, by, what, detail, texts);
  return moved;
};

/** The claimant's to write: refuses a login that is not the order's runner. */
const claimedBy = (order: Order, login: string): void => {
  const fault = claimantFault(order, login);
  if (fault) throw new UsageFault(fault);
};

const must = <T extends object>(result: T | { fault: string }): T => {
  if ("fault" in result) throw new UsageFault(result.fault);
  return result;
};

/** The next order number of a workstream: one past the highest its orders carry, here or on any branch. */
export function nextOrder(records: string, workstream: string): number {
  const here = ordersOf(records, workstream).reduce((most, id) => Math.max(most, Number(/-O(\d+)$/.exec(id)?.[1] ?? 0)), 0);
  return Math.max(here, topOnBranches(records, "workstreams-order", new RegExp(`^${workstream}-O(\\d+)\\.json$`))) + 1;
}

/** `order add`: one more order of a change that has not landed, for one repository, with the steps every order carries; its approved lines are added after by `order step add`. */
/** What the plan's own check finds about one order, said as soon as it is added or moved; nothing is refused here, a start is. */
function sayPlanFindings(records: string, workstream: string, order: string): void {
  const check = planFindings(records, workstream);
  for (const line of findingLines({ ...check, lines: [], faults: check.faults.filter((one) => one.includes(order)), warnings: check.warnings.filter((one) => one.includes(order)) })) console.log(line);
}

function addRun(args: string[]): number {
  const words = readWords(args, { repo: VALUE, title: VALUE, summary: VALUE, after: VALUE });
  const { records, login } = where();
  const change = words.paths[0] ? read<any>(records, "change", words.paths[0]) : null;
  if (!change || change.isActive === false) throw new UsageFault("needs the id of a change of the dataset (`change open` makes one).");
  if (change.status === "LANDED" || change.status === "SHIPPED") throw new UsageFault(`change ${change.id} is ${change.status}; a landed change is never reopened, so the work is a new change.`);
  const repo = words.value("repo")?.trim();
  if (!repo) throw new UsageFault("needs `--repo`: the one repository the order writes in.");
  const retired = linesFault("order", { title: words.value("title"), summary: words.value("summary") });
  if (retired) throw new UsageFault(retired);
  const held = ordersOf(records, change.workstreamId), after = listFrom(words.value("after"));
  const outside = after.filter((id) => !held.includes(id));
  if (outside.length) throw new UsageFault(`\`--after\` names ${outside.join(", ")}, no order of ${change.workstreamId}.`);
  const order = newOrder(change.workstreamId, change.id, nextOrder(records, change.workstreamId), { title: words.value("title")?.trim() || change.words, summary: words.value("summary")?.trim() || null, repo, dependsOn: after });
  // THE THINKING IS CHECKED BEFORE THE FIRST WRITE (RULE.DEVEX.FUNCTION.149): the change's first order opens with that step.
  if (owesChallenge(change, held.filter((id) => readOrder(records, id)?.changeId === change.id).length))
    order.steps.unshift({ text: CHALLENGE_TEXT, kind: "PROVE", status: "TODO", by: null, at: null, proof: null, found: null, lens: null, decisionId: null });
  writeOrder(records, order, login, "created", { change: change.id });
  console.log(`ok · order ${order.id} · change ${change.id} · ${repo} · ${order.steps.length} steps`);
  sayPlanFindings(records, change.workstreamId, order.id);
  const unchecked = challengeFault(order);
  if (unchecked) console.log(unchecked);
  return 0;
}

/** `order step add`: the decision is ANSWERED, of the order's workstream and one its change rests on (a fix change rests on none, so any answered one),
 * or one that replaces such a decision: the change then rests on that one too (RULE.DEVEX.WORKSPACE.459). An order nobody holds takes its lines from anyone. */
function stepAddRun(args: string[]): number {
  const words = readWords(args, { words: VALUE, decision: VALUE, kind: VALUE });
  const { records, login } = where();
  const order = orderNamed(records, words.paths[1]);
  if (order.runner !== null) claimedBy(order, login);
  const retired = linesFault("step", { words: words.value("words") });
  if (retired) throw new UsageFault(retired);
  const id = decisionId(words.value("decision") ?? "");
  const change = read<any>(records, "change", order.changeId), decision = id ? read<any>(records, "decision", id) : null;
  if (!decision || decision.workstreamId !== change?.workstreamId) throw new UsageFault(`needs \`--decision\`: the decision of the workstream the line comes from${id ? `; it finds no \`${id}\`` : ""}.`);
  if (decision.status !== "ANSWERED") throw new UsageFault(`${decisionName(decision)} is ${decision.status}; a step carries a line of an ANSWERED decision.`);
  const replaces = !change.isFix && !change.decisionIds.includes(id) && [...withReplaced(records, id)].some((one) => change.decisionIds.includes(one));
  if (!change.isFix && !replaces && !change.decisionIds.includes(id)) throw new UsageFault(`change ${change.id} does not rest on ${decisionName(decision)}; the line goes on an order of a change opened from it.`);
  const { order: next, n } = must(stepAdd(order, words.value("words") ?? "", id, (words.value("kind") ?? "WRITE").toUpperCase()));
  if (replaces) save(records, "change", { ...change, decisionIds: [...change.decisionIds, id] }, login, "rests on", { decision: id });
  writeOrder(records, next, login, "step add", { step: n, decision: id });
  console.log(`ok · ${order.id} step ${n} added · decision ${decisionName(decision)}`);
  return 0;
}

/** Orders of one repository share one branch in one checkout, so they take turns (RULE.DEVEX.WORKSPACE.316): the one that runs is named. */
function turnFault(records: string, order: Order): string | null {
  const workstream = order.id.replace(/-O\d+$/, "");
  const running = ordersOf(records, workstream).filter((id) => id !== order.id).map((id) => readOrder(records, id))
    .find((other) => other !== null && other.isActive !== false && other.status === "RUNNING" && other.repo === order.repo);
  return running ? `${order.id} changes ${order.repo}, where ${running.id} is running; orders of one repository take turns (RULE.DEVEX.WORKSPACE.316): land it, or \`order hold ${running.id}\`.` : null;
}

/** Refuses the start of an order whose turn has not come (RULE.DEVEX.WORKSPACE.813), or that is held for a decision (RULE.DEVEX.WORKSPACE.459). One already running keeps its claim. */
const inTurn = (records: string, order: Order): Order => {
  const fault = order.status === "PLANNED" || order.status === "HELD" ? decisionHoldFault(records, order) ?? waitFault(records, order) ?? coreFault(records, order) ?? turnFault(records, order) : null;
  if (fault) throw new UsageFault(fault);
  return order;
};

/** `order after`: what an order waits on, changed on the person's words, which the order's log keeps. An order that has landed or stopped keeps its history. */
function afterRun(args: string[]): number {
  const words = readWords(args, { on: VALUE, words: VALUE });
  const { records, login } = where();
  const order = orderNamed(records, words.paths[0]);
  if (order.status === "LANDED" || order.status === "STOPPED") throw new UsageFault(`${order.id} is ${order.status}.`);
  if (order.runner !== null) claimedBy(order, login);
  const said = words.value("words")?.trim(), typed = words.value("on")?.trim();
  if (!typed) throw new UsageFault("needs `--on`: the orders it waits on, or `none`.");
  if (!said) throw new UsageFault("needs `--words`: what the person said that moves it.");
  const on = typed === "none" ? [] : listFrom(typed), workstream = order.id.replace(/-O\d+$/, ""), held = ordersOf(records, workstream);
  const outside = on.filter((id) => !held.includes(id) || id === order.id);
  if (outside.length) throw new UsageFault(`\`--on\` names ${outside.join(", ")}, no other order of ${workstream}.`);
  writeOrder(records, { ...order, dependsOn: on }, login, "after", { from: order.dependsOn, to: on, words: said });
  const plan = releasePlan(records, workstream);
  if ("fault" in plan) {
    writeOrder(records, order, login, "after undone", { fault: plan.fault });
    throw new UsageFault(`would leave no order to run: ${plan.fault}`);
  }
  console.log(`ok · ${order.id} waits on ${on.length ? on.join(", ") : "nothing"}`);
  sayPlanFindings(records, workstream, order.id);
  return 0;
}

function claimRun(args: string[]): number {
  const words = readWords(args);
  const { records, login } = where();
  const order = must(claim(inTurn(records, orderNamed(records, words.paths[0])), login, new Date())).order;
  saved(records, order, login, "claim");
  console.log(`ok · ${order.id} is ${login}'s until ${order.claimedUntil}`);
  return 0;
}

function takeRun(args: string[]): number {
  const words = readWords(args, { reason: VALUE });
  const { records, login } = where();
  const before = inTurn(records, orderNamed(records, words.paths[0]));
  const order = must(take(before, login, new Date(), words.value("reason") ?? "")).order;
  saved(records, order, login, "take", { from: before.runner, reason: words.value("reason") });
  console.log(`ok · ${order.id} moved from ${before.runner ?? "no one"} to ${login} until ${order.claimedUntil}`);
  return 0;
}

const stop = (status: "HELD" | "STOPPED") => (args: string[]): number => {
  const words = readWords(args, { reason: VALUE, unclaimed: FLAG });
  const { records, login } = where();
  const before = orderNamed(records, words.paths[0]);
  if (!words.value("reason")) throw new UsageFault("needs a `--reason`.");
  // AN ORDER NOBODY CLAIMED is held or stopped by the workstream's owner without claiming it first.
  if (words.given("unclaimed")) {
    if (before.runner !== null) throw new UsageFault(`${before.id} is ${before.runner}'s; leave \`--unclaimed\` out.`);
    const owner = workstreamOf(records, before.id.replace(/-O\d+$/, ""))?.owner ?? null;
    if (owner !== null && owner !== login) throw new UsageFault(`${before.id} is nobody's yet, and its workstream is ${owner}'s: only ${owner} ${status === "HELD" ? "holds" : "stops"} it unclaimed.`);
  } else claimedBy(before, login);
  if (before.status === "LANDED" || before.status === "STOPPED") throw new UsageFault(`${before.id} is ${before.status}.`);
  const order = { ...before, status: status as string, claimedUntil: status === "STOPPED" ? null : before.claimedUntil };
  saved(records, order, login, status === "HELD" ? "hold" : "stop", { reason: words.value("reason") });
  console.log(`ok · ${order.id} is ${status}`);
  return 0;
};

function entryRun(args: string[]): number {
  const words = readWords(args, { kind: VALUE, "form-reason": VALUE, repo: VALUE, path: VALUE, operation: VALUE, reason: VALUE, deliverable: VALUE,
    script: VALUE, input: VALUE, scope: VALUE, "dry-run-report": VALUE, command: VALUE });
  if (words.paths[0] !== "add") throw new UsageFault("takes `add <order-id>`.");
  const { records, login } = where();
  const order = orderNamed(records, words.paths[1]);
  const entry: Entry = { kind: (words.value("kind") ?? "").toUpperCase(), formReason: words.value("form-reason") ?? "" };
  const put = (key: keyof Entry, option: string): void => { const v = words.value(option); if (v !== null) (entry as Record<string, unknown>)[key] = key === "operation" ? v.toUpperCase() : v; };
  put("repo", "repo"); put("path", "path"); put("operation", "operation"); put("reason", "reason"); put("deliverableId", "deliverable"); put("script", "script"); put("scope", "scope"); put("dryRunReport", "dry-run-report"); put("command", "command");
  if (words.given("input")) entry.inputs = words.values("input");
  claimedBy(order, login);
  if (entry.kind === "TRANSFORM") {
    const missing = [["script", entry.script], ["dry-run report", entry.dryRunReport]].filter(([, name]) => !name || !existsSync(join(orderDir(records, order.id), "patch", name))).map(([what, name]) => `${what} \`${name ?? ""}\``);
    if (missing.length) throw new UsageFault(`the TRANSFORM entry's ${missing.join(" and ")} must exist in the order's \`patch/\` folder (${join(orderDir(records, order.id), "patch")}).`);
  }
  const added = must(addEntry(order, entry)).order;
  // THE PASSES THE FILES' ROWS OWE ARE STEPS OF THE ORDER (RULE.DEVEX.AGENT.258), added as an entry brings a row in; a fix change owes none.
  const passed = read<any>(records, "change", order.changeId)?.isFix
    ? { order: added, added: [] as string[] }
    : withPasses(added, passTexts(rowsOfFiles(filesOf(added.patch ?? []))));
  const next = passed.order;
  const file = filesOf([entry])[0];
  const kinds = file ? kindsIn(eventWorkspace(process.cwd())) : undefined;
  const fileKind = file ? kindOf(`/${file.replace(":", "/")}`, kinds)?.id ?? null : null;
  saved(records, next, login, "entry add", { kind: entry.kind, path: entry.path ?? entry.script ?? entry.command ?? null, ...(file ? { fileKind } : {}) });
  console.log(`ok · ${order.id} patch entry ${(next.patch ?? []).length} · ${entry.kind}`);
  if (file) console.log(entryLines(file, filesOf(next.patch ?? []), kinds).join("\n"));
  // A file the table holds no row for owes no pass, and is said so it does not go unseen.
  if (file && !rowOfFile(file)) console.log(`no row of the planning-by-domain table holds ${file}: no pass is owed for it.`);
  if (passed.added.length) console.log(["passes owed before ready, now steps of the order:", ...passed.added.map((one) => `  - ${one}`)].join("\n"));
  return 0;
}

/**
 * The passes the branch's own files owe, added as steps, and the step refused while one is TODO. The files are those the commits changed, base to head at the
 * code review and base to the merged tip at the landing, together with those the entries name. Where the commits cannot be read here, the step is refused.
 */
function branchGate(root: string, records: string, login: string, order: Order, landing: boolean,
  said: { noFiles: boolean; base: string | null; head: string | null; merge: string | null }): void {
  const workstream = order.id.replace(/-O\d+$/, ""), set = setOf(root, workstream, workstreamOf(records, workstream)?.subject ?? null);
  const places = [...(set ? [join(set, order.repo)] : []), join(root, order.repo)];
  const sha = (value: string | null | undefined): string | null => (value && /^[0-9a-f]{7,40}$/.test(value) ? value : null);
  let paths: string[] = [];
  if (landing ? saysNoFiles(order) : said.noFiles) {
    const carried = trailerFiles(places, order.id);
    if (carried.length) throw new UsageFault(`cannot take \`${order.id}\` as changing no repository file: commits with its \`Order:\` trailer changed ${carried.join(", ")}.`);
  } else {
    const base = sha(said.base ?? order.baseCommit), tip = sha(landing ? said.merge : said.head ?? order.headCommit);
    if (!base || !tip) return; // the step's own refusal names what is missing
    const read = landing ? mergedFiles(places, order.repo, base, tip) : rangeFiles(places, order.repo, base, tip);
    if ("fault" in read) throw new UsageFault(read.fault);
    paths = read.files;
  }
  // What a docs step says it brought up to date is on the branch.
  if (!(landing ? saysNoFiles(order) : said.noFiles)) {
    const named = order.steps.filter((one) => isDocsPass(one) && one.status === "DONE").flatMap((one) => docsNamed(one.proof ?? "", order.repo));
    const astray = docsFault(named, paths);
    if (astray) {
      // The step is open again, so its proof can be given as it should be.
      saved(records, { ...order, steps: order.steps.map((one) => (isDocsPass(one) && one.status === "DONE" ? { ...one, status: "TODO", by: null, at: null, proof: null, found: null } : one)) }, login, "docs step reopened", { reason: astray });
      throw new UsageFault(`refuses the ${landing ? "landing" : "review"}: ${astray} The docs step is open again.`);
    }
  }
  if (read<any>(records, "change", order.changeId)?.isFix) return;
  const branch = paths.map((path) => `${order.repo}:${path}`), named = filesOf(order.patch ?? []);
  const owed = passTexts(rowsOfFiles([...named, ...branch]));
  const passed = withPasses(order, owed);
  if (passed.added.length) saved(records, passed.order, login, "passes from the branch", { added: passed.added.length });
  const open = passed.order.steps.flatMap((one, i) => (one.status === "TODO" && owed.includes(one.text) ? [`  ${i + 1}. ${one.text}`] : []));
  const unheld = branch.filter((file) => !named.includes(file));
  if (unheld.length) console.log([`no entry of ${order.id} holds these files the branch changed:`, ...unheld.map((file) => `  - ${file}`)].join("\n"));
  if (open.length) throw new UsageFault([
    `refuses the ${landing ? "landing" : "review"}: ${open.length === 1 ? "a pass is" : "passes are"} still owed for the files of ${order.id}${passed.added.length ? `, ${passed.added.length} added now` : ""} (rule 258):`,
    ...open, ...(unheld.length ? [`files no entry holds: ${unheld.join(", ")}`] : []),
    "Mark each done with how it was checked, or drop it with its reason, then run this again."].join("\n"));
}

function stepRun(args: string[]): number {
  if (args[0] === "add") return stepAddRun(args);
  const words = readWords(args, { proof: VALUE, reason: VALUE, lens: VALUE, by: VALUE, result: VALUE, branch: VALUE, base: VALUE, head: VALUE, merge: VALUE, commit: VALUE, review: VALUE, found: VALUE, "no-files": FLAG, reopen: FLAG });
  const [verb, id, number] = words.paths;
  if (verb !== "done" && verb !== "drop") throw new UsageFault("takes `add <order-id>`, `done <order-id> <n>` or `drop <order-id> <n>`.");
  const n = Number(number);
  if (!Number.isInteger(n) || n < 1) throw new UsageFault("needs the step's number, counted from 1.");
  const { root, records, login } = where();
  const order = orderNamed(records, id);
  if (words.given("reopen")) {
    if (verb !== "done") throw new UsageFault("`--reopen` goes with `step done <order-id> <n> --reason <why>`.");
    claimedBy(order, login);
    const why = words.value("reason")?.trim();
    const { order: next, reopened } = must(stepReopen(order, n, why ?? ""));
    saved(records, next, login, "step reopen", { step: n, reason: why });
    console.log(`ok · ${order.id} step ${reopened.join(", ")} open again`);
    return 0;
  }
  // A REVIEW IS READ BY SOMEONE WHO DID NOT DO THE WORK (RULE.DEVEX.WORKSPACE.812): another login records their own, or the claimant names the reader with `--by`.
  const reviewing = verb === "done" && order.steps[n - 1]?.kind === "REVIEW";
  if (words.given("by") && !reviewing) throw new UsageFault("`--by` names the reader of a REVIEW step; any other step is its claimant's.");
  const found = words.value("found") ?? words.value("result");
  const reader = words.value("by")?.trim() || login;
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(reader)) throw new UsageFault("`--by` is a GitHub handle, or the name of the agent that read it.");
  const unheldCheck = verb === "done" && order.runner === null && isChallenge(order.steps[n - 1] ?? { text: "" });
  if (!unheldCheck && (!reviewing || order.runner === null)) claimedBy(order, login);
  const at = new Date().toISOString();
  const answers = words.value("review");
  if (answers !== null && !reviewing) throw new UsageFault("`--review` holds a REVIEW step's answers; no other step takes it.");
  if (answers !== null && !existsSync(answers)) throw new UsageFault(`\`--review\` names no file: ${answers}.`);
  let message: string | undefined;
  if (verb === "done" && words.value("merge")) {
    const workstream = id.replace(/-O\d+$/, ""), set = setOf(root, workstream, workstreamOf(records, workstream)?.subject ?? null);
    const roots = [join(root, order.repo), ...(set ? [join(set, order.repo)] : [])];
    for (const dir of roots) {
      try { message = execFileSync("git", ["-C", dir, "log", "-1", "--format=%B", words.value("merge") as string], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); break; } catch { /* not this checkout */ }
    }
  }
  if (verb === "done") {
    const set = setOf(root, id.replace(/-O\d+$/, ""), workstreamOf(records, id.replace(/-O\d+$/, ""))?.subject ?? null);
    const fault = proofFault(words.value("proof") ?? "", [join(root, order.repo), ...(set ? [join(set, order.repo)] : [])], order.repo);
    if (fault) throw new UsageFault(fault);
    const unfound = foundFault(found);
    if (unfound) throw new UsageFault(unfound);
  }
  const step = order.steps[n - 1];
  const noFiles = words.given("no-files");
  if (noFiles && !(verb === "done" && step && isCodeReview(step))) throw new UsageFault("`--no-files` is said at the code review; no other step takes it.");
  // THE BRANCH IS READ AT THE CODE REVIEW AND AGAIN AT THE LANDING (RULE.DEVEX.AGENT.258), so a file no entry named still brings its row's passes.
  if (verb === "done" && step?.status === "TODO" && order.status === "RUNNING" && (isCodeReview(step) || step.kind === "LAND"))
    branchGate(root, records, login, order, step.kind === "LAND", { noFiles, base: words.value("base"), head: words.value("head"), merge: words.value("merge") });
  const result = verb === "drop"
    ? stepDrop(order, n, words.value("reason") ?? "", login, at)
    : stepDone(order, n, { answers: answers === null ? undefined : readFileSync(answers, "utf8"), message, proof: words.value("proof") ?? "", found: found ?? undefined, by: reader, at, lens: words.value("lens") ?? undefined,
        noFiles, branch: words.value("branch") ?? undefined, base: words.value("base") ?? undefined, head: words.value("head") ?? undefined, merge: words.value("merge") ?? undefined,
        commits: words.values("commit").map((one) => { const [repo, commit] = one.split("="); return { repo, commit }; }) });
  const next = must(result).order;
  const moved = saved(records, next, login, `step ${verb}`, { step: n });
  if (reviewing && reader !== login && !peopleOf(root).includes(reader) && !agentRan(root, reader))
    console.log(`warning · \`${reader}\` is no teammate this workspace records and no agent that has run on this machine; the review is kept as named.`);
  console.log(`ok · ${order.id} step ${n} ${verb === "done" ? "DONE" : "DROPPED"}${next.status === "LANDED" ? " · the order is LANDED" : ""}${moved === "LANDED" ? ` · its change ${order.changeId} is LANDED` : ""}`);
  // THE MANAGING RATIO AT EACH LANDING (RULE.DEVEX.WORKSPACE.477), read from the telemetry.
  if (next.status === "LANDED") console.log(splitLine(splitOf(root, order.id.split("-")[0])));
  return 0;
}

const dayIn = (zone: string | null) => (at: string): string => {
  const when = new Date(at);
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: zone ?? "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).format(when); }
  catch { return when.toISOString().slice(0, 10); }
};

/**
 * Appends this machine's finished days to the signed-in login's part of the usage log (`workstreams-usage/<login>.jsonl`). A line holds the contract's fields: a day, the
 * stage, the hours, the tokens, the cost and the helper runs; the workstream's id (a digit string), the deliverable and the order (the turns' `deliverable` tag, where it is a
 * deliverable's id or an order's) and the count of turns whose model has no price (`unpricedTurns`), which add tokens and no cost. A day is one line for each workstream,
 * deliverable and order it worked on; the totals show on the Insights site only.
 * The stage of a turn is its own; one that names none is BUILD where it ran under an order and IDEATE elsewhere.
 */
function usageRun(): number {
  const { root, records, login } = where();
  const state = readJsonSafe(join(root, ".spndevex", "state.json"));
  const dayOf = dayIn(state?.developer?.timezone ?? null);
  const today = dayOf(new Date().toISOString());
  // A turn is tagged with its window's workstream folder (`042-restructure`); where the dataset holds a workstream of that number, the line is that record's.
  const recorded = (tag: string | null): string | null => {
    const number = /^(\d+)-/.exec(tag ?? "")?.[1];
    return number !== undefined && read(records, "workstream", String(Number(number))) !== null ? String(Number(number)) : tag;
  };
  const own = readLines(root).filter((one) => one.workstream !== null)
    .map((one) => ({ ...one, workstream: recorded(one.workstream), stage: usageStage(one, one.part !== null && /-O\d+$/.test(one.part) ? "BUILD" : "IDEATE") }));
  ensureUnion(records);
  // A finished day is written once; a turn that arrives after its day was written is appended as the difference, so a day can still grow. Today is never written.
  const fresh = freshUsage(readUsage(usageFile(records, login)), usageLines(own, login, "IDEATE", dayOf), today);
  appendLog(records, "usage", fresh);
  recordCommandTimings(root);
  console.log(`ok · usage appended for ${login}: ${fresh.length ? `${fresh.length} line(s), ${fresh.slice(0, 4).map((one) => `${one.day} ${one.stage}`).join(", ")}${fresh.length > 4 ? ", …" : ""}` : "no finished day to add"}`);
  return 0;
}

/** `order brief`: writes the brief of a helper's piece of the order, from its steps and patch entries, to `<id>/brief.md` and keeps it by reference in the order. */
function briefRun(args: string[]): number {
  const words = readWords(args, { model: VALUE, limits: VALUE });
  const { records, login } = where();
  const order = orderNamed(records, words.paths[0]);
  claimedBy(order, login);
  const opts = { model: words.value("model") ?? "", limits: words.value("limits") ?? "" };
  const fault = briefFault(order, opts);
  if (fault) throw new UsageFault(fault);
  writeBrief(records, order, opts, login);
  console.log(`ok · ${order.id} brief written to ${join(orderDir(records, order.id), "brief.md")}`);
  return 0;
}

/** `order report write`: folds a helper's report file into the order, before any new work. */
function reportRun(args: string[]): number {
  const words = readWords(args);
  if (words.paths[0] !== "write") throw new UsageFault("takes `write <order-id> <report.md>`.");
  return foldOrderReport(words.paths[1], words.paths[2]);
}

/**
 * Folds a report into one order of the dataset. With no file named it reads the order's own `report.md`. `workstream report write`
 * reads a report of a workstream of records through this too, so the two commands cannot differ.
 */
export function foldOrderReport(id: string | undefined, named?: string): number {
  const { records, login } = where();
  const order = orderNamed(records, id);
  const file = named ?? join(orderDir(records, order.id), "report.md");
  if (!existsSync(file)) throw new UsageFault(named ? "needs the report file the helper wrote." : `finds no report at \`${file}\`.`);
  claimedBy(order, login);
  const text = readFileSync(file, "utf8");
  const meta = frontMatter(text);
  if (meta === null) throw new UsageFault("the report opens with no front matter between two `---` lines.");
  const folded = must(foldReport(order, meta));
  saved(records, folded.order, login, "report", { outcome: meta.outcome as string, unnamed: folded.unnamed.length }, { report: resolve(file) });
  console.log(`ok · ${order.id} report folded (${String(meta.outcome)})`);
  if (folded.unnamed.length) console.log(`unnamed, to answer before new work:\n${folded.unnamed.map((one) => `  - ${one}`).join("\n")}`);
  return 0;
}

export const actions: Record<string, Action> = {
  add: { describe: "add an order to a change that has not landed, for one repository, with the steps every order carries", usage: "<change-id> --repo <repo> [--title <text>] [--summary <text>] [--after <order-id>,…]", run: addRun },
  after: { describe: "change what an order waits on, with the person's words that move it", usage: "<order-id> --on <order-id>,…|none --words <text>", run: afterRun },
  claim: { describe: "claim an order for three days; refused while an order it waits on has not landed", usage: "<order-id>", run: claimRun },
  take: { describe: "take an order another holds, with the reason", usage: "<order-id> --reason <why>", run: takeRun },
  hold: { describe: "hold an order while an ask changes what it builds", usage: "<order-id> --reason <why> [--unclaimed]", run: stop("HELD") },
  stop: { describe: "stop an order cut short", usage: "<order-id> --reason <why> [--unclaimed]", run: stop("STOPPED") },
  entry: { describe: "add a patch entry (PLANNED, WRITTEN, TRANSFORM or GENERATE) with the line on why it took that form", usage: "add <order-id> --kind <kind> --form-reason <why> [--repo --path --operation --reason --deliverable --script --input --scope --dry-run-report --command]", run: entryRun },
  step: { describe: "add an approved line of a decision as a step, before the review; mark a step done with its proof (REVIEW records the review of a reader who did not do the work, LAND the merge commit), or drop it with its reason", usage: "add <order-id> --words <text> --decision <id> [--kind WRITE|GENERATE|TEST|PROVE] | done|drop <order-id> <n> --proof <how checked> --found <what was found> | --reason <text> [--lens --by <reader> --review <file> --branch --base --head --merge --commit <repo>=<sha>] [--no-files]", run: stepRun },
  brief: { describe: "write a helper's brief from the order's steps and patch entries, with its model and limits", usage: "<order-id> --model <model> --limits <text>", run: briefRun },
  report: { describe: "fold a helper's report into the order (the order must have sent a brief)", usage: "write <order-id> <report.md>", run: reportRun },
  usage: { describe: "append this machine's finished days to the signed-in login's part of the usage log", usage: "", run: () => usageRun() },
};
