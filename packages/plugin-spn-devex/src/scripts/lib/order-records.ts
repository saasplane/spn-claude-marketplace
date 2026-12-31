// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326) and § The agent picks each entry's form (RULE.DEVEX.WORKSPACE.773)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The order records of a DOMAINS workstream: claim, steps, patch entries, review and usage, as files of the `spn-workstreams` dataset
// (see the book's workstream chapter for the layout). Every write goes through the dataset command and appends a line to the order's `events.jsonl`.
// The pure parts take and return values and touch no file.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { writeWhole } from "./workstream.ts";
import { save } from "./workstream-records.ts";
import { devexRepoOf } from "./kpis.ts";
import { priceOf } from "./model-prices.ts";
import type { Line } from "./cost.ts";
import { briefRows, filesOf, reviewAnswers, reviewForm } from "./order-kinds.ts";
import { PASS_MARK, docsProofFault, isDocsPass } from "./domain-table.ts";
import { challengeFault, isChallenge } from "./challenge.ts";

const DATASETS = join("data", "datasets");

/** The workstreams dataset a devex repository holds, `<org>-workstreams` (SaaS Plane's own `spn-workstreams` first); null where it holds none. */
function datasetOf(devex: string): string | null {
  let names: string[] = [];
  try { names = readdirSync(join(devex, DATASETS)).filter((name) => name.endsWith("-workstreams")).sort(); } catch { return null; }
  if (names.includes("spn-workstreams")) return "spn-workstreams";
  return names.find((name) => existsSync(join(devex, DATASETS, name, "dataset.json"))) ?? null;
}
/** The folders of Support's `WORKSTREAMS_ORDER` and `WORKSTREAMS_WORKSTREAM` record types: each code in lowercase with dashes. */
export const ORDER_FOLDER = "workstreams-order";
export const WORKSTREAM_FOLDER = "workstreams-workstream";
/** The usage log of the dataset: Support's `WORKSTREAMS_USAGE`, a LOG with one part for each login (`<login>.jsonl`), listed in its `files.jsonl`. */
export const USAGE_FOLDER = "workstreams-usage";

export const ENTRY_KINDS = ["PLANNED", "WRITTEN", "TRANSFORM", "GENERATE"] as const;
export const OPERATIONS = ["ADD", "MODIFY", "REMOVE", "MOVE", "GENERATE"] as const;
export const STEP_KINDS = ["WRITE", "GENERATE", "REVIEW", "TEST", "PROVE", "LAND"] as const;
export const LENSES = ["STRATEGY", "LEAD", "ARCHITECT", "SERVER_DEV", "WEB_DEV", "QA", "INFRA", "PRODUCT", "UX", "UI", "MARKETING", "VOICE", "SALES", "BUSINESS", "GROWTH", "SUPPORT", "FINANCE", "TRUST", "DATA", "AI", "PARTNER"] as const;
/** The stages a usage line may name: the contract's `SPDevExStageType`. */
export const USAGE_STAGES = ["IDEATE", "DESIGN", "BUILD", "TEST", "DELIVER", "MEASURE", "OPERATE"] as const;
/** A lens as the records hold it, whatever case or dash it was typed in: `server-dev` is `SERVER_DEV`. */
export const lensOf = (typed: string): string => typed.trim().toUpperCase().replace(/-/g, "_");
/** How long a claim holds, renewed by the claimant's push. */
export const CLAIM_DAYS = 3;

export type Entry = {
  kind: string; formReason: string; repo?: string | null; path?: string | null; operation?: string | null; reason?: string | null; deliverableId?: string | null;
  script?: string | null; inputs?: string[] | null; scope?: string | null;
  dryRunReport?: string | null; command?: string | null;
};
/** A step as the contract holds it: what it does, the lens a REVIEW step owes, how it was checked (`proof`) and what was found. */
export type Step = { text: string; kind: string; status: string; by: string | null; at: string | null; proof: string | null; found?: string | null; lens?: string | null; decisionId?: string | null };
export type Order = {
  id: string; isActive: boolean; changeId: string; order: number; title: string; repo: string; runner: string | null; claimedUntil: string | null; status: string;
  dependsOn: string[]; steps: Step[]; ledger: { repo: string; commit: string }[]; brief: string | null; report: string | null; summary?: string | null;
  patch?: Entry[] | null; branch?: string | null; baseCommit?: string | null; headCommit?: string | null;
  mergeCommit?: string | null;
};
/**
 * One line of the usage log: the contract's `SPDSTWorkstreamsUsage` — the day, login and stage, the hours, tokens, cost and helper runs; the `workstream` id (a digit string),
 * the `deliverable` and the `order` the work belongs to (null where it belongs to none), and the `unpricedTurns`, the turns whose model has no price. `cost` is the
 * priced turns' sum and never a null. A line written before 30.0.1 holds none of the three; a reader takes a missing one as null (and `unpricedTurns` as 0).
 */
/** A money value as a record holds it: the amount with its currency (RULE.SUPPORT.DATA.002). The price table is in US dollars. */
export type Money = { amount: number; currencyCode: string };
export const usd = (amount: number): Money => ({ amount, currencyCode: "USD" });

export type UsageLine = {
  day: string; login: string; stage: string; agentMinutes: number; tokensIn: number; tokensOut: number; cost: Money; helperRuns: number;
  workstreamId?: string | null; deliverableId?: string | null; orderId?: string | null; unpricedTurns?: number | null;
};

const present = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const SHA = /^[0-9a-f]{7,40}$/;

/** The dataset's records folder of the devex repository beside (or at) `root`, or null where there is none. */
export function recordsOf(root: string): string | null {
  const devex = devexRepoOf(root);
  const code = devex === null ? null : datasetOf(devex);
  if (devex === null || code === null) return null;
  const dataset = join(devex, DATASETS, code);
  // A dataset just made holds no record yet, so it has its `dataset.json` and no `records/` folder.
  return existsSync(join(dataset, "records")) || existsSync(join(dataset, "dataset.json")) ? join(dataset, "records") : null;
}

export const orderFile = (records: string, id: string): string => join(records, ORDER_FOLDER, `${id}.json`);
export const orderDir = (records: string, id: string): string => join(records, ORDER_FOLDER, id);

export function readOrder(records: string, id: string): Order | null {
  try { return JSON.parse(readFileSync(orderFile(records, id), "utf8")) as Order; } catch { return null; }
}

/** Writes an order through the dataset command, which refuses what its contract does not take, and appends its event line: who did what, when. A text (`brief`, `report`) is given as its file. */
export function writeOrder(records: string, order: Order, by: string, what: string, detail: Record<string, unknown> = {}, texts: { brief?: string; report?: string } = {}): void {
  save(records, "order", order, by, what, detail, texts);
}

/** The fields each kind of entry holds; the contract says a kind "leaves the rest out", so a field of another kind is refused. */
export const KIND_FIELDS: Record<string, readonly string[]> = {
  PLANNED: ["repo", "path", "operation", "reason", "deliverableId"],
  WRITTEN: ["repo", "path", "operation", "reason"],
  TRANSFORM: ["script", "inputs", "scope", "dryRunReport"],
  GENERATE: ["command", "repo"],
};

/** What refuses a patch entry: the kind and the one line on why it took that form (RULE.DEVEX.WORKSPACE.773), and the fields its kind names. [] where it stands. */
export function entryFaults(entry: Partial<Entry>): string[] {
  const faults: string[] = [];
  if (!present(entry.kind) || !(ENTRY_KINDS as readonly string[]).includes(entry.kind)) {
    faults.push(`names no kind: an entry is ${ENTRY_KINDS.join(", ")}`);
    return faults;
  }
  if (!present(entry.formReason)) faults.push("has no `formReason`: one line on why it took the form of a hand change, a script or a generated file");
  const strays = Object.entries(entry).filter(([key, value]) => value !== undefined && value !== null && !["kind", "formReason"].includes(key) && !KIND_FIELDS[entry.kind as string].includes(key)).map(([key]) => key);
  if (strays.length) faults.push(`${entry.kind} leaves out ${strays.map((one) => `\`${one}\``).join(", ")}: they belong to another kind of entry`);
  const need = (field: keyof Entry): void => { if (!present(entry[field])) faults.push(`${entry.kind} needs \`${field}\``); };
  if (entry.kind === "PLANNED") {
    need("repo"); need("path"); need("reason");
    if (!present(entry.operation) || !(OPERATIONS as readonly string[]).includes(entry.operation)) faults.push(`PLANNED needs \`operation\`, one of ${OPERATIONS.join(", ")}`);
  } else if (entry.kind === "WRITTEN") {
    need("repo"); need("path");
  } else if (entry.kind === "TRANSFORM") {
    need("script"); need("scope"); need("dryRunReport");
    if (!Array.isArray(entry.inputs) || entry.inputs.length === 0) faults.push("TRANSFORM needs `inputs`, what the script reads");
  } else need("command");
  return faults;
}

/** The entries of an order that carry no kind or no form reason, as the REVIEW step reads them (P68). */
export const unformedEntries = (order: Order): number[] =>
  (order.patch ?? []).flatMap((entry, at) => (!present(entry.kind) || !present(entry.formReason) ? [at + 1] : []));

/** Adds an entry to an order, or says why not. A landed or stopped order takes none. */
export function addEntry(order: Order, entry: Entry): { order: Order } | { fault: string } {
  if (order.status === "LANDED" || order.status === "STOPPED") return { fault: `${order.id} is ${order.status}; a landed order keeps its entries as history.` };
  const faults = entryFaults(entry);
  if (faults.length) return { fault: `the entry ${faults.join("; ")}.` };
  return { order: { ...order, patch: [...(order.patch ?? []), entry] } };
}

const seeded = (kind: string, text: string, lens: string | null = null): Step => ({ text, kind, status: "TODO", by: null, at: null, proof: null, found: null, lens, decisionId: null });

/** The steps every committing order carries: the work, its review, the tests and the landing (commit-and-push, helper-order). */
export const SEEDED_STEPS: readonly Step[] = [seeded("WRITE", "write the change on its branch"), seeded("REVIEW", "the change reviewer reads it whole; its findings are the proof"), seeded("TEST", "run the tier the change reaches"), seeded("LAND", "merge with the Change and Order trailers")];

/** A new order of a change, PLANNED and no one's, with the seeded steps; `at` is its place among the workstream's orders, which its id carries. */
export const newOrder = (workstream: string, changeId: string, at: number, over: { title: string; repo: string; summary?: string | null; dependsOn?: string[] }): Order => ({
  id: `${workstream}-O${at}`, isActive: true, changeId, order: at, title: over.title, repo: over.repo, runner: null, claimedUntil: null, status: "PLANNED",
  dependsOn: over.dependsOn ?? [], steps: SEEDED_STEPS.map((one) => ({ ...one })), ledger: [], brief: null, report: null, summary: over.summary ?? null,
});

/** The lenses a step's text names, in its own order. A pass by two views names both, and the step's one `lens` field holds the first. */
export const lensesNamed = (text: string): string[] => [...text.matchAll(/`([A-Z_]+)`/g)].map((one) => one[1]).filter((one) => (LENSES as readonly string[]).includes(one));

/** An order with a step for each pass it does not hold yet, placed before its landing (RULE.DEVEX.AGENT.258). */
export function withPasses(order: Order, texts: readonly string[]): { order: Order; added: string[] } {
  // A pass that names a lens is that lens's review; any other is a check of the agent's own choosing.
  const lensIn = (text: string): string | null => lensesNamed(text)[0] ?? null;
  const added = texts.filter((text) => !order.steps.some((one) => one.text === text));
  if (!added.length) return { order, added };
  const make = (text: string): Step => seeded(lensIn(text) ? "REVIEW" : "PROVE", text, lensIn(text));
  const before = (steps: readonly Step[], at: number, more: readonly Step[]): Step[] => (at < 0 ? [...steps, ...more] : [...steps.slice(0, at), ...more, ...steps.slice(at)]);
  let steps = before(order.steps, order.steps.findIndex((one) => one.kind === "LAND"), added.filter((text) => !isDocsPass({ text })).map(make));
  // The docs step stands before the code review, so whoever reads the code reads the docs with it; after a review already done, before the landing.
  const review = steps.findIndex((one) => isCodeReview(one) && one.status === "TODO");
  steps = before(steps, review >= 0 ? review : steps.findIndex((one) => one.kind === "LAND"), added.filter((text) => isDocsPass({ text })).map(make));
  return { order: { ...order, steps }, added };
}

/** The decision a step carries a line of, by its id, or null for a step every order carries. */
export const decisionOfStep = (step: Pick<Step, "decisionId">): string | null => step.decisionId ?? null;

/** The review every order carries, of the code: the REVIEW step that is no row's pass. */
export const isCodeReview = (step: Pick<Step, "kind" | "text">): boolean => step.kind === "REVIEW" && !step.text.startsWith(PASS_MARK);
export const codeReviewed = (order: Pick<Order, "steps">): boolean => order.steps.some((one) => isCodeReview(one) && one.status === "DONE");
/** What the code review's finding says where the order changes no file of its repository, so its landing has no merge commit to read. */
export const NO_FILES = "changes no repository file";
export const saysNoFiles = (order: Pick<Order, "steps" | "headCommit">): boolean => !order.headCommit && order.steps.some((one) => isCodeReview(one) && one.status === "DONE" && (one.found ?? "").endsWith(NO_FILES));

/**
 * `order step add`: an approved line becomes a step of the order (RULE.DEVEX.WORKSPACE.811), placed before its REVIEW step so the review reads it; with no REVIEW step it is last.
 * Refused once the order has landed, stopped or been reviewed, since the review read no such line; for a REVIEW or LAND step, which every order already carries; and for a line
 * the order already holds. Returns the order and the step's number.
 */
export function stepAdd(order: Order, words: string, decisionId: string, kind: string): { order: Order; n: number } | { fault: string } {
  if (order.status === "LANDED" || order.status === "STOPPED") return { fault: `${order.id} is ${order.status}; the line goes on another order (\`order add\`).` };
  if (codeReviewed(order)) return { fault: `${order.id} is reviewed, and its review read no such line; the line goes on another order (\`order add\`).` };
  if (!present(words)) return { fault: "needs `--words`: the approved line, as the decision says it." };
  if (!(STEP_KINDS as readonly string[]).includes(kind) || kind === "REVIEW" || kind === "LAND") return { fault: "`--kind` is one of WRITE, GENERATE, TEST, PROVE; an order carries its REVIEW and LAND steps from the start." };
  const text = words.trim();
  const held = order.steps.findIndex((one) => one.text === text && one.decisionId === decisionId);
  if (held >= 0) return { fault: `${order.id} already holds this line, as step ${held + 1}.` };
  const review = order.steps.findIndex(isCodeReview);
  const at = review < 0 ? order.steps.length : review;
  return { order: { ...order, steps: [...order.steps.slice(0, at), { ...seeded(kind, text), decisionId }, ...order.steps.slice(at)] }, n: at + 1 };
}

/** Whether a claim still holds at `now`. */
export const claimHolds = (order: Order, now: Date): boolean => order.runner !== null && order.claimedUntil !== null && new Date(order.claimedUntil).getTime() > now.getTime();

const until = (now: Date): string => new Date(now.getTime() + CLAIM_DAYS * 86_400_000).toISOString();

/** Whether `login` is the claimant of the order: the entries, steps, hold and stop are the claimant's to write (the claim shows who works). */
export function claimantFault(order: Order, login: string): string | null {
  if (order.runner === null) return `${order.id} has no claimant; claim it first with \`order claim ${order.id}\`.`;
  if (order.runner !== login) return `${order.id} is ${order.runner}'s${order.claimedUntil ? ` until ${order.claimedUntil}` : ""}; ${login} takes it with \`order take ${order.id} --reason "…"\` before writing to it.`;
  return null;
}

/** The trailers a LAND merge commit carries (F4.16): `Order: <this order's id>` and a `Change: <id>` naming the order's change. A fault, or null where it carries both. */
export function trailersFault(order: Order, message: string): string | null {
  const trailer = (name: string): string[] => [...message.matchAll(new RegExp(`^${name}:[ \\t]*(\\S+)[ \\t]*$`, "gm"))].map((one) => one[1]);
  if (!trailer("Order").includes(order.id)) return `the merge commit carries no \`Order: ${order.id}\` trailer.`;
  if (!trailer("Change").includes(order.changeId)) return `the merge commit carries no \`Change: ${order.changeId}\` trailer.`;
  return null;
}

/** `order claim`: the order is the person's for three days; refused while another's claim holds. Claiming one's own order renews it. */
export function claim(order: Order, login: string, now: Date): { order: Order } | { fault: string } {
  if (order.status === "LANDED" || order.status === "STOPPED") return { fault: `${order.id} is ${order.status}.` };
  if (claimHolds(order, now) && order.runner !== login)
    return { fault: `${order.id} is held by ${order.runner} until ${order.claimedUntil}; take it with \`order take ${order.id} --reason "…"\`.` };
  const unchecked = challengeFault(order);
  if (unchecked) return { fault: unchecked };
  return { order: { ...order, runner: login, claimedUntil: until(now), status: order.status === "PLANNED" ? "RUNNING" : order.status } };
}

/** `order take`: the order moves to the person whatever holds it, and the reason is written to the event log by the caller. */
export function take(order: Order, login: string, now: Date, reason: string): { order: Order } | { fault: string } {
  if (!present(reason)) return { fault: "taking an order needs a `--reason`." };
  if (order.status === "LANDED" || order.status === "STOPPED") return { fault: `${order.id} is ${order.status}.` };
  const unchecked = challengeFault(order);
  if (unchecked) return { fault: unchecked };
  return { order: { ...order, runner: login, claimedUntil: until(now), status: order.status === "PLANNED" || order.status === "HELD" ? "RUNNING" : order.status } };
}

export type Done = { /** The text of the `--review` file: each file's answers. */ answers?: string; message?: string; /** How it was checked. */ proof: string; /** What was found. */ found?: string; by: string; at: string; lens?: string; branch?: string; base?: string; head?: string; noFiles?: boolean; merge?: string; commits?: { repo: string; commit: string }[] };

/**
 * `order step done <id> <n>`: the step is DONE with how it was checked (`proof`) and what was found (`found`). Three kinds carry what they must:
 * - the code review (RULE.DEVEX.WORKSPACE.326, .773) refuses an order whose entries do not all name their kind and a form reason, any entry still PLANNED (the code is not
 *   on its branch), and a reader who holds the order (RULE.DEVEX.WORKSPACE.812); it keeps its lens on its own step and the branch with its base and head commits on the order.
 * - a pass a file's row owes that is a lens's review keeps its lens on its step (RULE.DEVEX.AGENT.258).
 * - LAND refuses while the code review or a pass is open (F4.16), and records the merge commit.
 * - the order is LANDED once every step is done or dropped, and never while one is open or with no code review done (RULE.DEVEX.WORKSPACE.811, .812).
 * - any other step refuses a step number out of range, a step already done, and an empty proof.
 */
export function stepDone(order: Order, n: number, done: Done): { order: Order } | { fault: string } {
  const at = n - 1;
  const step = order.steps[at];
  if (!step) return { fault: `${order.id} has no step ${n}; it has ${order.steps.length}.` };
  if (step.status !== "TODO") return { fault: `step ${n} of ${order.id} is already ${step.status}.` };
  if (!present(done.proof)) return { fault: "needs a `--proof`: how the step was checked." };
  // The check of the thinking is recorded before anyone holds the order, since a claim is refused while it is open.
  if (order.status !== "RUNNING" && !(isChallenge(step) && order.status === "PLANNED")) return { fault: `${order.id} is ${order.status}; claim it first with \`order claim\`${order.status === "HELD" ? " (a held order resumes on a take)" : ""}.` };
  if (isDocsPass(step)) {
    const unsaid = docsProofFault(done.proof as string, order.repo);
    if (unsaid) return { fault: `the docs step ${unsaid}` };
  }
  let next: Order = { ...order };
  let found = done.found ?? null;
  let lens: string | null = step.lens ?? null;
  if (isChallenge(step) && !present(found)) return { fault: "needs `--found`: what the check of the thinking changed, or that it changed nothing." };
  if (step.kind === "REVIEW") {
    const typed = present(done.lens) ? lensOf(done.lens) : lens;
    if (typed === null || !(LENSES as readonly string[]).includes(typed)) return { fault: `needs \`--lens\`, one of ${LENSES.join(", ")}.` };
    lens = typed;
    if (!present(found)) return { fault: "needs `--found`: what the review found." };
  }
  if (isCodeReview(step)) {
    const unformed = unformedEntries(order);
    if (unformed.length) return { fault: `refuses the review: entr${unformed.length === 1 ? "y" : "ies"} ${unformed.join(", ")} name${unformed.length === 1 ? "s" : ""} no kind or no \`formReason\` (rule 773).` };
    const planned = (order.patch ?? []).flatMap((entry, i) => (entry.kind === "PLANNED" ? [i + 1] : []));
    if (planned.length) return { fault: `refuses the review: entr${planned.length === 1 ? "y" : "ies"} ${planned.join(", ")} still PLANNED; the code is written on the branch and recorded as WRITTEN, TRANSFORM or GENERATE before it is reviewed.` };
    if (done.by === order.runner) return { fault: `refuses the review: ${done.by} holds ${order.id}, and a review is read by someone who did not do the work (rule 812). Name its reader with \`--by\`: a teammate's GitHub handle, or the agent that read it, such as \`spn-change-reviewer\`.` };
    // Each file the entries name is answered, and no finding is left without what was done about it (RULE.DEVEX.AGENT.254).
    const files = filesOf(order.patch ?? []);
    if (files.length) {
      if (!present(done.answers)) return { fault: `needs \`--review <file>\`, the answers for each file of the order:\n\n${reviewForm(files)}\n` };
      const { faults, findings } = reviewAnswers(files, done.answers as string);
      if (faults.length) return { fault: `refuses the review: ${faults.join("; ")}. Answer a finding as \`<finding> → <what was done>\`.` };
      found = [found, `${files.length} file(s) answered`, ...findings].join(" · ");
    }
    const branch = done.branch ?? order.branch, base = done.base ?? order.baseCommit, head = done.head ?? order.headCommit;
    if (done.noFiles) {
      if ((order.patch ?? []).some((entry) => entry.kind !== "PLANNED")) return { fault: "refuses `--no-files`: the order holds patch entries, so it changes files." };
      found = `${found} · ${NO_FILES}`;
    } else if (!present(branch) || !present(base) || !present(head))
      return { fault: "the review needs `--branch`, `--base` and `--head`, so the files the branch changed are read; an order that changes no repository file says so with `--no-files`." };
    if (present(branch) && !/^(feat|fix)\/\d{3}-\S+/.test(branch)) return { fault: "names a branch other than `feat/<nnn>-<subject>` or `fix/<nnn>-<subject>`." };
    for (const [name, sha] of [["--base", base], ["--head", head]] as const) if (present(sha) && !SHA.test(sha)) return { fault: `\`${name}\` is no commit id.` };
    next = { ...next, branch: branch ?? null, baseCommit: base ?? null, headCommit: head ?? null };
  } else if (step.kind === "LAND") {
    if (!codeReviewed(order)) return { fault: "cannot land with the code review undone (F4.16): its REVIEW step records it." };
    const owed = order.steps.flatMap((one, i) => (i !== at && one.status === "TODO" && one.text.startsWith(PASS_MARK) ? [`${i + 1}. ${one.text}`] : []));
    if (owed.length) return { fault: `cannot land with a pass still owed (rule 258): ${owed.join("; ")}. Mark each done with how it was checked, or drop it with its reason.` };
    if (saysNoFiles(order)) { next = { ...next, ledger: [...order.ledger, ...(done.commits ?? [])] }; }
    else if (!present(done.merge) || !SHA.test(done.merge)) return { fault: "needs `--merge <commit>`, the merge commit with its `Change:` and `Order:` trailers." };
    else {
    if (done.message === undefined) return { fault: "cannot read the merge commit's message to check its trailers: name the repository's checkout." };
    const missing = trailersFault(order, done.message);
    if (missing) return { fault: missing };
    next = { ...next, mergeCommit: done.merge, ledger: [...order.ledger, ...(done.commits ?? [])] };
    }
  }
  next.steps = order.steps.map((one, i) => (i === at ? { ...one, status: "DONE", by: done.by, at: done.at, proof: done.proof, found, lens } : one));
  return landedWhenDone(next);
}

/** The order as it stands after a step is done or dropped: LANDED once none is open, refused where that would land it with no code review done. */
function landedWhenDone(order: Order): { order: Order } | { fault: string } {
  if (order.steps.some((one) => one.status === "TODO")) return { order };
  if (!codeReviewed(order)) return { fault: `cannot land ${order.id} with no review recorded: a REVIEW step, read by someone who did not do the work, records it.` };
  return { order: { ...order, status: "LANDED" } };
}

/** `order step drop`: the step is dropped with its reason as its proof; the code review and the landing are never dropped. */
/**
 * `order step done <id> <n> --reopen`: a step done or dropped is open again, on a reason. A review read the work as it was, so a later review that is done opens
 * again with it. A landed or stopped order keeps its history.
 */
export function stepReopen(order: Order, n: number, reason: string): { order: Order; reopened: number[] } | { fault: string } {
  if (order.status === "LANDED" || order.status === "STOPPED") return { fault: `${order.id} is ${order.status}; what is wrong goes on another order (\`change fix\`).` };
  const step = order.steps[n - 1];
  if (!step) return { fault: `${order.id} has no step ${n}.` };
  if (step.status === "TODO") return { fault: `step ${n} of ${order.id} is already open.` };
  if (!present(reason)) return { fault: "needs a `--reason`: why the step is open again." };
  const reopened: number[] = [];
  const steps = order.steps.map((one, i) => {
    if (i !== n - 1 && !(i > n - 1 && one.kind === "REVIEW" && !one.text.startsWith("pass · ") && one.status === "DONE")) return one;
    reopened.push(i + 1);
    return { ...one, status: "TODO", by: null, at: null, proof: null, found: null };
  });
  return { order: { ...order, steps }, reopened };
}

export function stepDrop(order: Order, n: number, reason: string, by: string, at: string): { order: Order } | { fault: string } {
  const step = order.steps[n - 1];
  if (!step) return { fault: `${order.id} has no step ${n}.` };
  if (step.status !== "TODO") return { fault: `step ${n} of ${order.id} is already ${step.status}.` };
  if (isCodeReview(step) || step.kind === "LAND" || isChallenge(step)) return { fault: `a ${isChallenge(step) ? "challenge" : step.kind} step is never dropped.` };
  if (!present(reason)) return { fault: "needs a `--reason`; a dropped step carries it as its proof." };
  const steps = order.steps.map((one, i) => (i === n - 1 ? { ...one, status: "DROPPED", by, at, proof: reason, found: null } : one));
  return landedWhenDone({ ...order, steps });
}

// ---------------------------------------------------------------------------- brief and report

/** The models a brief may name for a helper. */
export const HELPER_MODELS = ["haiku", "sonnet", "opus", "fable"] as const;

/** A patch entry as one line of the brief: its kind, what it touches and why it took that form. */
const entryLine = (entry: Entry, at: number): string => {
  const what = entry.kind === "TRANSFORM" ? `script \`${entry.script}\` over ${(entry.inputs ?? []).join(", ")} (${entry.scope})`
    : entry.kind === "GENERATE" ? `\`${entry.command}\``
    : `${entry.operation ?? "change"} \`${entry.repo}:${entry.path}\`${entry.reason ? ` — ${entry.reason}` : ""}`;
  return `${at + 1}. ${entry.kind} · ${what} · form: ${entry.formReason}`;
};

/** The views a step is owed by, as the brief names them: every one its text names where its lens is among them, else its lens. */
const lensesOfStep = (step: Step): string => {
  const named = lensesNamed(step.text);
  return step.lens && named.includes(step.lens) ? named.join(" and ") : step.lens ?? "";
};

/**
 * The brief of a helper's piece of an order, written from the order alone: its title and repository, what it depends on, its steps and its patch entries with the line on why each
 * took its form, the limits and the model, and how the report comes back. A helper has no other context, so the brief names everything it must do and not do.
 * A TODO step is the work; a done one is what stands behind it.
 */
export function briefText(order: Order, opts: { model: string; limits: string; rows?: readonly string[]; nameOf?: (id: string) => string }): string {
  const steps = order.steps.map((one, i) => `${i + 1}. ${one.kind}${one.lens ? ` ${lensesOfStep(one)}` : ""} · ${one.text}${one.decisionId ? ` · decision ${opts.nameOf?.(one.decisionId) ?? one.decisionId}` : ""} · ${one.status}${one.proof ? ` · ${one.proof}` : ""}${one.found ? ` · found ${one.found}` : ""}`);
  const entries = (order.patch ?? []).map(entryLine);
  return [
    `# Brief for ${order.id} — ${order.title}`,
    "",
    `Repository: \`${order.repo}\` · change \`${order.changeId}\` · order status ${order.status}${order.dependsOn.length ? ` · after ${order.dependsOn.join(", ")}` : ""}`,
    `Model: ${opts.model}`,
    "",
    "## Steps",
    ...steps,
    "",
    "## Patch entries",
    ...(entries.length ? entries : ["None are named yet: write the entries you make with `spn-devex workstream order entry add`, each with its kind and why it took that form."]),
    "",
    ...(opts.rows ?? briefRows(filesOf(order.patch ?? []))),
    "## Limits",
    opts.limits,
    "",
    "## The report",
    "What you need only while you work stays in the session's scratch folder, outside every repository, and is never committed; what must outlive the work goes into this report or the order's patch.",
    `Write the report as a Markdown file whose front matter names \`part\`, \`outcome\`, \`proof\`, \`commits\`, \`followUps\` and \`unnamed\` (a name, a shape or a construct no entry holds: stop and list it there). The order's claimant folds it with \`spn-devex workstream order report write ${order.id} <file>\` before any new work, and a REVIEW step reads it.`,
    "",
  ].join("\n");
}

/** What refuses a brief: the model it names and a limits line (a helper with no limits runs unbounded). */
export function briefFault(order: Order, opts: { model: string; limits: string }): string | null {
  if (order.status === "LANDED" || order.status === "STOPPED") return `${order.id} is ${order.status}; a landed order takes no brief.`;
  if (!(HELPER_MODELS as readonly string[]).includes(opts.model)) return `needs \`--model\`, one of ${HELPER_MODELS.join(", ")}.`;
  if (!present(opts.limits)) return "needs `--limits`: what the helper may touch and when it stops.";
  return null;
}

/**
 * Folds a helper's report into its order: the report is kept by reference (`<id>/report.md`) and its commits join the ledger. A report is folded only after a brief was written,
 * and only when its front matter names an outcome and a proof; the names it lists under `unnamed` are returned so the claimant answers them before new work (RULE.DEVEX.WORKSPACE.495).
 */
export function foldReport(order: Order, meta: Record<string, unknown>): { order: Order; unnamed: string[] } | { fault: string } {
  if (!order.brief) return { fault: `${order.id} has no brief; a report folds back only into an order that sent one with \`order brief\`.` };
  if (!present(meta.outcome)) return { fault: "the report's front matter names no `outcome`." };
  if (!present(meta.proof)) return { fault: "the report's front matter names no `proof`." };
  const commits = (Array.isArray(meta.commits) ? meta.commits : []).filter((one): one is string => typeof one === "string" && SHA.test(one));
  const held = new Set(order.ledger.map((one) => one.commit));
  const unnamed = (Array.isArray(meta.unnamed) ? meta.unnamed : []).filter(present);
  return { order: { ...order, ledger: [...order.ledger, ...commits.filter((one) => !held.has(one)).map((commit) => ({ repo: order.repo, commit }))] }, unnamed };
}

// ---------------------------------------------------------------------------- usage

/** The stage a telemetry line counts as in a usage line: its own, with Bootstrap as Ideate; `fallback` where it names none. */
export function usageStage(line: Pick<Line, "stage">, fallback: string): string {
  const named = (line.stage ?? "").toUpperCase();
  const stage = named === "BOOTSTRAP" ? "IDEATE" : named;
  return (USAGE_STAGES as readonly string[]).includes(stage) ? stage : fallback;
}

const round = (value: number, places = 2): number => Math.round(value * 10 ** places) / 10 ** places;

/**
 * The usage lines of a person's telemetry lines, rolled up by day and stage: agent hours of the turns, tokens in (input and cache writes) and out, the cost in USD of the turns
 * the price table prices (a turn it does not price adds tokens and no cost; the refresh counts those from the telemetry) and the distinct helper agents that ran. `dayOf` reads
 * a line's day in the developer's zone; a line with no time counts nowhere.
 */
export function usageLines(lines: readonly Line[], login: string, fallback: string, dayOf: (at: string) => string): UsageLine[] {
  const groups = new Map<string, UsageLine & { agents: Set<string> }>();
  for (const one of lines) {
    if (!one.at) continue;
    const day = dayOf(one.at), stage = usageStage(one, fallback);
    const workstream = workstreamOf(one), order = orderOf(one), deliverable = deliverableOf(one);
    const key = `${day}|${stage}|${workstream ?? ""}|${deliverable ?? ""}|${order ?? ""}`;
    const held = groups.get(key) ?? { day, login, stage, agentMinutes: 0, tokensIn: 0, tokensOut: 0, cost: usd(0), helperRuns: 0, workstreamId: workstream, deliverableId: deliverable, orderId: order, unpricedTurns: 0, agents: new Set<string>() };
    held.agentMinutes += one.ms / 60_000;
    held.tokensIn += one.input + one.cacheWrite;
    held.tokensOut += one.output;
    const money = priceOf(one.model, one);
    if (money !== null) held.cost.amount += money; else held.unpricedTurns = (held.unpricedTurns ?? 0) + 1;
    if (one.agent) held.agents.add(one.agent);
    groups.set(key, held);
  }
  return [...groups.values()].map(({ agents, ...line }) => ({ ...line, agentMinutes: round(line.agentMinutes), cost: usd(round(line.cost.amount, 4)), helperRuns: agents.size }))
    .sort((a, b) => a.day.localeCompare(b.day) || a.stage.localeCompare(b.stage) || Number(a.workstreamId ?? 0) - Number(b.workstreamId ?? 0) || Number(a.deliverableId ?? 0) - Number(b.deliverableId ?? 0) || (a.orderId ?? "").localeCompare(b.orderId ?? ""));
}

/** The workstream id a telemetry line belongs to, a digit string (`55`), or null for work outside a workstream. */
const workstreamOf = (line: Pick<Line, "workstream">): string | null => (line.workstream !== null && /^\d+$/.test(line.workstream) ? String(Number(line.workstream)) : null);
/** The deliverable a telemetry line was spent on: its `deliverable` tag where that is a deliverable's id, a digit string, else null. */
const deliverableOf = (line: Pick<Line, "part">): string | null => (line.part !== null && /^\d+$/.test(line.part) ? line.part : null);
/** The order a telemetry line belongs to: its part where that is an order id (`<change>-O<n>`), else null. */
const orderOf = (line: Pick<Line, "part">): string | null => (line.part !== null && /-O\d+$/.test(line.part) ? line.part : null);

export const usageFile = (records: string, login: string): string => join(records, USAGE_FOLDER, `${login}.jsonl`);
const usageKey = (one: Pick<UsageLine, "day" | "login" | "stage" | "workstreamId" | "deliverableId" | "orderId">): string => `${one.day}|${one.login}|${one.stage}|${one.workstreamId ?? ""}|${one.deliverableId ?? ""}|${one.orderId ?? ""}`;
/** A person's day and stage, whatever the workstream and the order: where a line written before 30.0.1 holds the whole of it. */
const dayStageKey = (one: Pick<UsageLine, "day" | "login" | "stage">): string => `${one.day}|${one.login}|${one.stage}`;
const unpriced = (one: Pick<UsageLine, "unpricedTurns">): number => one.unpricedTurns ?? 0;

export function readUsage(file: string): UsageLine[] {
  if (!existsSync(file)) return [];
  const out: UsageLine[] = [];
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    if (!raw.trim()) continue;
    try { out.push(JSON.parse(raw) as UsageLine); } catch { /* a torn last line is skipped */ }
  }
  return out;
}

/** Every usage line of every login the dataset holds, in the order of their files. */
export function allUsage(records: string): UsageLine[] {
  let names: string[] = [];
  try { names = readdirSync(join(records, USAGE_FOLDER)).filter((name) => name.endsWith(".jsonl") && name !== "files.jsonl").sort(); } catch { return []; }
  return names.flatMap((name) => readUsage(join(records, USAGE_FOLDER, name)));
}

/**
 * What a login's finished days still owe its part of the usage log, given the lines it holds (`before` is today, so a day still running is never written). The log is
 * append-only and merged by union, so a line is never rewritten: a person's day and stage is written once, and where more of it is found later (a turn that arrived after
 * the day was written) only the difference is owed as a further line, which every reader sums with the first.
 */
export function freshUsage(written: readonly UsageLine[], lines: readonly UsageLine[], before: string): UsageLine[] {
  const sum = (held: UsageLine | undefined, one: UsageLine): UsageLine => held ? { ...held, agentMinutes: held.agentMinutes + one.agentMinutes, tokensIn: held.tokensIn + one.tokensIn, tokensOut: held.tokensOut + one.tokensOut,
    cost: usd(held.cost.amount + one.cost.amount), helperRuns: held.helperRuns + one.helperRuns, unpricedTurns: unpriced(held) + unpriced(one) } : { ...one };
  // A line written before 30.0.1 has neither member at all and is the whole of its day and stage; one with a null workstream is work outside a workstream, and stands beside the others.
  const legacy = new Set(written.filter((one) => one.workstreamId === undefined && one.orderId === undefined).map(dayStageKey));
  // A day and stage that holds a whole line is differenced as one line, its written lines and its new ones each summed, so it is never counted again under its workstreams and orders.
  const group = (from: readonly UsageLine[]): Map<string, UsageLine> => {
    const sums = new Map<string, UsageLine>();
    for (const one of from) {
      const whole = legacy.has(dayStageKey(one));
      const key = whole ? dayStageKey(one) : usageKey(one);
      sums.set(key, sum(sums.get(key), whole ? { ...one, workstreamId: null, deliverableId: null, orderId: null } : one));
    }
    return sums;
  };
  const sums = group(written);
  const fresh: UsageLine[] = [];
  for (const [key, one] of group(lines)) {
    if (one.day >= before) continue;
    const held = sums.get(key);
    if (!held) { fresh.push(one); continue; }
    const more = { ...one, agentMinutes: round(one.agentMinutes - held.agentMinutes), tokensIn: one.tokensIn - held.tokensIn, tokensOut: one.tokensOut - held.tokensOut, cost: usd(round(one.cost.amount - held.cost.amount, 4)),
      helperRuns: Math.max(0, one.helperRuns - held.helperRuns), unpricedTurns: Math.max(0, unpriced(one) - unpriced(held)) };
    if (more.agentMinutes > 0 || more.tokensIn > 0 || more.tokensOut > 0) fresh.push(more);
  }
  return fresh;
}

/** The union merge of a dataset's list files, written once beside the records so two clones' appended lines never conflict (F4.20). */
export function ensureUnion(records: string): void {
  const file = join(dirname(dirname(records)), ".gitattributes");
  const line = "records/**/*.jsonl merge=union";
  const held = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (!held.split("\n").includes(line)) writeWhole(file, `${held}${held === "" || held.endsWith("\n") ? "" : "\n"}${line}\n`);
}

/** The ids of every order the dataset holds for a workstream (`<ws>-O<n>`). */
export function ordersOf(records: string, workstream: string): string[] {
  try { return readdirSync(join(records, ORDER_FOLDER)).filter((name) => name.endsWith(".json") && name.startsWith(`${workstream}-O`)).map((name) => name.slice(0, -5)).sort(); } catch { return []; }
}
