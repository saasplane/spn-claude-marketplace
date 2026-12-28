// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326) and § The agent picks each entry's form (RULE.DEVEX.WORKSPACE.773)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The order records of a DOMAINS workstream: claim, steps, patch entries, review and usage, as files of the `saasplane-workstreams` dataset
// (see the book's workstream chapter for the layout). Every write appends a line to the order's `events.jsonl`.
// The pure parts take and return values and touch no file.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { writeWhole } from "./workstream.ts";
import { devexRepoOf } from "./kpis.ts";
import { priceOf } from "./model-prices.ts";
import type { Line } from "./cost.ts";

export const DATASET = join("data", "datasets", "saasplane-workstreams");
export const ORDER_FOLDER = "workstreams-order";
export const WORKSTREAM_FOLDER = "workstreams-workstream";
export const USAGE_FILE = "usage.jsonl";

export const ENTRY_KINDS = ["PLANNED", "WRITTEN", "TRANSFORM", "GENERATE"] as const;
export const OPERATIONS = ["ADD", "MODIFY", "REMOVE", "MOVE", "GENERATE"] as const;
export const STEP_KINDS = ["WRITE", "GENERATE", "REVIEW", "TEST", "PROVE", "LAND"] as const;
export const LENSES = ["strategy", "lead", "architect", "server-dev", "web-dev", "qa", "infra", "product", "ux", "ui", "marketing", "voice", "sales", "business", "growth", "support", "finance", "trust", "data", "ai", "partner"] as const;
/** The stages a usage line may name: the contract's `SPDevExStageType`. */
export const USAGE_STAGES = ["IDEATE", "DESIGN", "BUILD", "TEST", "DELIVER", "MEASURE", "OPERATE"] as const;
/** How long a claim holds, renewed by the claimant's push. */
export const CLAIM_DAYS = 3;

export type Entry = {
  kind: string; formReason: string; repo?: string | null; path?: string | null; operation?: string | null; reason?: string | null; partId?: string | null;
  branch?: string | null; baseCommit?: string | null; headCommit?: string | null; script?: string | null; inputs?: string[] | null; scope?: string | null;
  dryRunReport?: string | null; command?: string | null;
};
export type Step = { text: string; kind: string; status: string; by: string | null; at: string | null; proof: string | null };
export type Order = {
  id: string; isActive: boolean; changeId: string; order: number; title: string; repo: string; runner: string | null; claimedUntil: string | null; status: string;
  dependsOn: string[]; steps: Step[]; ledger: { repo: string; commit: string }[]; brief: string | null; report: string | null; summary?: string | null;
  patch?: Entry[] | null; branch?: string | null; baseCommit?: string | null; headCommit?: string | null;
  review?: { lens: string; by: string; at: string; result: string } | null; mergeCommit?: string | null;
};
export type UsageLine = { day: string; login: string; stage: string; agentHours: number; tokensIn: number; tokensOut: number; cost: number | null; helperRuns: number };

const present = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const SHA = /^[0-9a-f]{7,40}$/;

/** The dataset's records folder of the devex repository beside (or at) `root`, or null where there is none. */
export function recordsOf(root: string): string | null {
  const devex = devexRepoOf(root);
  const folder = devex === null ? null : join(devex, DATASET, "records");
  return folder !== null && existsSync(folder) ? folder : null;
}

export const orderFile = (records: string, id: string): string => join(records, ORDER_FOLDER, `${id}.json`);
export const orderDir = (records: string, id: string): string => join(records, ORDER_FOLDER, id);

export function readOrder(records: string, id: string): Order | null {
  try { return JSON.parse(readFileSync(orderFile(records, id), "utf8")) as Order; } catch { return null; }
}

export function writeOrder(records: string, order: Order): void {
  writeWhole(orderFile(records, order.id), `${JSON.stringify(order, null, 2)}\n`);
}

/** A line of the order's event log: who did what, when. Append-only; the file is merged by union. */
export function logEvent(records: string, id: string, by: string, at: string, what: string, detail: Record<string, unknown> = {}): void {
  const file = join(orderDir(records, id), "events.jsonl");
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, `${JSON.stringify({ at, by, what, ...detail })}\n`);
}

/** What refuses a patch entry: the kind and the one line on why it took that form (RULE.DEVEX.WORKSPACE.773), and the fields its kind names. [] where it stands. */
export function entryFaults(entry: Partial<Entry>): string[] {
  const faults: string[] = [];
  if (!present(entry.kind) || !(ENTRY_KINDS as readonly string[]).includes(entry.kind)) {
    faults.push(`names no kind: an entry is ${ENTRY_KINDS.join(", ")}`);
    return faults;
  }
  if (!present(entry.formReason)) faults.push("has no `formReason`: one line on why it took the form of a hand change, a script or a generated file");
  const need = (field: keyof Entry): void => { if (!present(entry[field])) faults.push(`${entry.kind} needs \`${field}\``); };
  if (entry.kind === "PLANNED") {
    need("repo"); need("path"); need("reason");
    if (!present(entry.operation) || !(OPERATIONS as readonly string[]).includes(entry.operation)) faults.push(`PLANNED needs \`operation\`, one of ${OPERATIONS.join(", ")}`);
  } else if (entry.kind === "WRITTEN") {
    need("repo"); need("path"); need("branch"); need("baseCommit"); need("headCommit");
    if (present(entry.branch) && !/^(feat|fix)\/\d{3}-\S+/.test(entry.branch)) faults.push("WRITTEN names a branch other than `feat/<nnn>-<subject>` or `fix/<nnn>-<subject>`");
    for (const field of ["baseCommit", "headCommit"] as const) if (present(entry[field]) && !SHA.test(entry[field] as string)) faults.push(`WRITTEN \`${field}\` is no commit id`);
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

/** Whether a claim still holds at `now`. */
export const claimHolds = (order: Order, now: Date): boolean => order.runner !== null && order.claimedUntil !== null && new Date(order.claimedUntil).getTime() > now.getTime();

const until = (now: Date): string => new Date(now.getTime() + CLAIM_DAYS * 86_400_000).toISOString();

/** `order claim`: the order is the person's for three days; refused while another's claim holds. Claiming one's own order renews it. */
export function claim(order: Order, login: string, now: Date): { order: Order } | { fault: string } {
  if (order.status === "LANDED" || order.status === "STOPPED") return { fault: `${order.id} is ${order.status}.` };
  if (claimHolds(order, now) && order.runner !== login)
    return { fault: `${order.id} is held by ${order.runner} until ${order.claimedUntil}; take it with \`order take ${order.id} --reason "…"\`.` };
  return { order: { ...order, runner: login, claimedUntil: until(now), status: order.status === "PLANNED" ? "RUNNING" : order.status } };
}

/** `order take`: the order moves to the person whatever holds it, and the reason is written to the event log by the caller. */
export function take(order: Order, login: string, now: Date, reason: string): { order: Order } | { fault: string } {
  if (!present(reason)) return { fault: "taking an order needs a `--reason`." };
  if (order.status === "LANDED" || order.status === "STOPPED") return { fault: `${order.id} is ${order.status}.` };
  return { order: { ...order, runner: login, claimedUntil: until(now), status: order.status === "PLANNED" || order.status === "HELD" ? "RUNNING" : order.status } };
}

export type Done = { proof: string; by: string; at: string; lens?: string; result?: string; branch?: string; base?: string; head?: string; merge?: string; commits?: { repo: string; commit: string }[] };

/**
 * `order step done <id> <n>`: the step is DONE with its proof. Three steps carry what they must:
 * - REVIEW (RULE.DEVEX.WORKSPACE.326, .773) refuses an order whose entries do not all name their kind and a form reason, and any entry still PLANNED (the code is not
 *   on its branch), and records the review (`--lens`, `--result`) and the branch with its base and head commits.
 * - LAND refuses while a REVIEW step stands undone or no review is recorded (F4.16), and records the merge commit; it lands the order when every step is done or dropped.
 * - any other step refuses a step number out of range, a step already done, and an empty proof.
 */
export function stepDone(order: Order, n: number, done: Done): { order: Order } | { fault: string } {
  const at = n - 1;
  const step = order.steps[at];
  if (!step) return { fault: `${order.id} has no step ${n}; it has ${order.steps.length}.` };
  if (step.status !== "TODO") return { fault: `step ${n} of ${order.id} is already ${step.status}.` };
  if (!present(done.proof)) return { fault: "needs a `--proof`: what shows the step is done." };
  if (order.status !== "RUNNING") return { fault: `${order.id} is ${order.status}; claim it first with \`order claim\`${order.status === "HELD" ? " (a held order resumes on a take)" : ""}.` };
  let next: Order = { ...order };
  if (step.kind === "REVIEW") {
    const unformed = unformedEntries(order);
    if (unformed.length) return { fault: `refuses the review: entr${unformed.length === 1 ? "y" : "ies"} ${unformed.join(", ")} name${unformed.length === 1 ? "s" : ""} no kind or no \`formReason\` (rule 773).` };
    const planned = (order.patch ?? []).flatMap((entry, i) => (entry.kind === "PLANNED" ? [i + 1] : []));
    if (planned.length) return { fault: `refuses the review: entr${planned.length === 1 ? "y" : "ies"} ${planned.join(", ")} still PLANNED; the code is written on the branch and recorded as WRITTEN, TRANSFORM or GENERATE before it is reviewed.` };
    if (!present(done.lens) || !(LENSES as readonly string[]).includes(done.lens)) return { fault: `needs \`--lens\`, one of ${LENSES.join(", ")}.` };
    if (!present(done.result)) return { fault: "needs `--result`: what the review found." };
    const branch = done.branch ?? order.branch, base = done.base ?? order.baseCommit, head = done.head ?? order.headCommit;
    if ((order.patch ?? []).some((entry) => entry.kind === "WRITTEN") && (!present(branch) || !present(base) || !present(head)))
      return { fault: "the order holds WRITTEN entries, so the review needs `--branch`, `--base` and `--head`." };
    next = { ...next, review: { lens: done.lens, by: done.by, at: done.at, result: done.result }, branch: branch ?? null, baseCommit: base ?? null, headCommit: head ?? null };
  } else if (step.kind === "LAND") {
    const open = order.steps.flatMap((one, i) => (one.kind === "REVIEW" && one.status === "TODO" ? [i + 1] : []));
    if (open.length) return { fault: `cannot land with the REVIEW step ${open.join(", ")} undone (F4.16).` };
    if (!order.review) return { fault: "cannot land with no review recorded: its REVIEW step records it." };
    if (!present(done.merge) || !SHA.test(done.merge)) return { fault: "needs `--merge <commit>`, the merge commit with its `Change:` and `Order:` trailers." };
    next = { ...next, mergeCommit: done.merge, ledger: [...order.ledger, ...(done.commits ?? [])] };
  }
  next.steps = order.steps.map((one, i) => (i === at ? { ...one, status: "DONE", by: done.by, at: done.at, proof: done.proof } : one));
  if (next.steps.every((one) => one.status !== "TODO")) next.status = "LANDED";
  return { order: next };
}

/** `order step drop`: the step is dropped with its reason as its proof; a REVIEW step is never dropped, since LAND needs it. */
export function stepDrop(order: Order, n: number, reason: string, by: string, at: string): { order: Order } | { fault: string } {
  const step = order.steps[n - 1];
  if (!step) return { fault: `${order.id} has no step ${n}.` };
  if (step.status !== "TODO") return { fault: `step ${n} of ${order.id} is already ${step.status}.` };
  if (step.kind === "REVIEW" || step.kind === "LAND") return { fault: `a ${step.kind} step is never dropped.` };
  if (!present(reason)) return { fault: "needs a `--reason`; a dropped step carries it as its proof." };
  const steps = order.steps.map((one, i) => (i === n - 1 ? { ...one, status: "DROPPED", by, at, proof: reason } : one));
  return { order: { ...order, steps } };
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
 * The usage lines of one folder, rolled up by day and stage from the telemetry lines already chosen for it: agent hours of the turns, tokens in
 * (input and cache writes) and out, the cost in USD at the price table (null where any turn's model is unpriced, so a gap is never a zero) and
 * the distinct helper agents that ran. `dayOf` reads a line's day in the developer's zone; a line with no time counts nowhere.
 */
export function usageLines(lines: readonly Line[], login: string, fallback: string, dayOf: (at: string) => string): UsageLine[] {
  const groups = new Map<string, UsageLine & { agents: Set<string>; priced: boolean }>();
  for (const one of lines) {
    if (!one.at) continue;
    const day = dayOf(one.at), stage = usageStage(one, fallback);
    const key = `${day}|${stage}`;
    const held = groups.get(key) ?? { day, login, stage, agentHours: 0, tokensIn: 0, tokensOut: 0, cost: 0, helperRuns: 0, agents: new Set<string>(), priced: true };
    held.agentHours += one.ms / 3_600_000;
    held.tokensIn += one.input + one.cacheWrite;
    held.tokensOut += one.output;
    const money = priceOf(one.model, one);
    if (money === null) held.priced = false; else held.cost = (held.cost ?? 0) + money;
    if (one.agent) held.agents.add(one.agent);
    groups.set(key, held);
  }
  return [...groups.values()].map(({ agents, priced, ...line }) => ({ ...line, agentHours: round(line.agentHours), cost: priced ? round(line.cost ?? 0, 4) : null, helperRuns: agents.size }))
    .sort((a, b) => a.day.localeCompare(b.day) || a.stage.localeCompare(b.stage));
}

export function readUsage(file: string): UsageLine[] {
  if (!existsSync(file)) return [];
  const out: UsageLine[] = [];
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    if (!raw.trim()) continue;
    try { out.push(JSON.parse(raw) as UsageLine); } catch { /* a torn last line is skipped */ }
  }
  return out;
}

/**
 * Appends the lines the file does not hold yet. The file is append-only and merged by union, so a line is never rewritten: a day is appended once, when it is finished
 * (`before` is today), and a line of the same day, login and stage is never written twice. Returns what was appended.
 */
export function appendUsage(file: string, lines: readonly UsageLine[], before: string): UsageLine[] {
  const held = new Set(readUsage(file).map((one) => `${one.day}|${one.login}|${one.stage}`));
  const fresh = lines.filter((one) => one.day < before && !held.has(`${one.day}|${one.login}|${one.stage}`));
  if (fresh.length === 0) return [];
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, fresh.map((one) => `${JSON.stringify(one)}\n`).join(""));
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

/** Every `usage.jsonl` of the dataset's orders and workstreams, with the workstream each belongs to (its id before `-O<n>`, or its own folder). */
export function usageFiles(records: string): { file: string; workstream: string }[] {
  const out: { file: string; workstream: string }[] = [];
  for (const [folder, workstreamOf] of [[ORDER_FOLDER, (name: string) => name.replace(/-O\d+$/, "")], [WORKSTREAM_FOLDER, (name: string) => name]] as const) {
    let names: string[] = [];
    try { names = readdirSync(join(records, folder)); } catch { continue; }
    for (const name of names) {
      const file = join(records, folder, name, USAGE_FILE);
      if (!name.endsWith(".json") && existsSync(file)) out.push({ file, workstream: workstreamOf(name) });
    }
  }
  return out;
}
