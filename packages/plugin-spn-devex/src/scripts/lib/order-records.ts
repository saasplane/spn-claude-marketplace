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
/** The usage log of the dataset: Support's `WORKSTREAMS_USAGE`, a LOG with one part for each login (`<login>.jsonl`), listed in its `files.jsonl`. */
export const USAGE_FOLDER = "workstreams-usage";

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
/**
 * One line of the usage log: the contract's `SPDSTWorkstreamsUsage` (day, login, stage, agentHours, tokensIn, tokensOut, cost, helperRuns) and what the contract has no
 * place for: `workstream` and `order` (null for the workstream's own work), which say whose the line is where the part is a login's, and `unpricedTurns`, the turns
 * whose model the price table lacks (their cost is not in `cost`, which is the priced turns' alone and never a null).
 */
export type UsageLine = { day: string; login: string; stage: string; workstream: string; order: string | null; agentHours: number; tokensIn: number; tokensOut: number; cost: number; unpricedTurns: number; helperRuns: number };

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

/** The fields each kind of entry holds; the contract says a kind "leaves the rest out", so a field of another kind is refused. */
export const KIND_FIELDS: Record<string, readonly string[]> = {
  PLANNED: ["repo", "path", "operation", "reason", "partId"],
  WRITTEN: ["repo", "path", "operation", "reason", "partId", "branch", "baseCommit", "headCommit"],
  TRANSFORM: ["script", "inputs", "scope", "dryRunReport", "partId"],
  GENERATE: ["command", "partId", "repo"],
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
  return { order: { ...order, runner: login, claimedUntil: until(now), status: order.status === "PLANNED" ? "RUNNING" : order.status } };
}

/** `order take`: the order moves to the person whatever holds it, and the reason is written to the event log by the caller. */
export function take(order: Order, login: string, now: Date, reason: string): { order: Order } | { fault: string } {
  if (!present(reason)) return { fault: "taking an order needs a `--reason`." };
  if (order.status === "LANDED" || order.status === "STOPPED") return { fault: `${order.id} is ${order.status}.` };
  return { order: { ...order, runner: login, claimedUntil: until(now), status: order.status === "PLANNED" || order.status === "HELD" ? "RUNNING" : order.status } };
}

export type Done = { message?: string; proof: string; by: string; at: string; lens?: string; result?: string; branch?: string; base?: string; head?: string; merge?: string; commits?: { repo: string; commit: string }[] };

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
    if (done.message === undefined) return { fault: "cannot read the merge commit's message to check its trailers: name the repository's checkout." };
    const missing = trailersFault(order, done.message);
    if (missing) return { fault: missing };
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
 * The usage lines of one order (or of the workstream's own work where `order` is null), rolled up by day and stage from the telemetry lines already chosen for it: agent
 * hours of the turns, tokens in (input and cache writes) and out, the cost in USD of the turns the price table prices, the turns it does not price (`unpricedTurns`, so a gap
 * is counted and never read as a zero) and the distinct helper agents that ran. `dayOf` reads a line's day in the developer's zone; a line with no time counts nowhere.
 */
export function usageLines(lines: readonly Line[], login: string, fallback: string, dayOf: (at: string) => string, workstream: string, order: string | null): UsageLine[] {
  const groups = new Map<string, UsageLine & { agents: Set<string> }>();
  for (const one of lines) {
    if (!one.at) continue;
    const day = dayOf(one.at), stage = usageStage(one, fallback);
    const key = `${day}|${stage}`;
    const held = groups.get(key) ?? { day, login, stage, workstream, order, agentHours: 0, tokensIn: 0, tokensOut: 0, cost: 0, unpricedTurns: 0, helperRuns: 0, agents: new Set<string>() };
    held.agentHours += one.ms / 3_600_000;
    held.tokensIn += one.input + one.cacheWrite;
    held.tokensOut += one.output;
    const money = priceOf(one.model, one);
    if (money === null) held.unpricedTurns += 1; else held.cost += money;
    if (one.agent) held.agents.add(one.agent);
    groups.set(key, held);
  }
  return [...groups.values()].map(({ agents, ...line }) => ({ ...line, agentHours: round(line.agentHours), cost: round(line.cost, 4), helperRuns: agents.size }))
    .sort((a, b) => a.day.localeCompare(b.day) || a.stage.localeCompare(b.stage));
}

export const usageFile = (records: string, login: string): string => join(records, USAGE_FOLDER, `${login}.jsonl`);
const usageKey = (one: Pick<UsageLine, "day" | "login" | "stage" | "workstream" | "order">): string => `${one.day}|${one.login}|${one.stage}|${one.workstream}|${one.order ?? ""}`;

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
 * Appends a login's finished days to its part of the usage log (`before` is today, so a day still running is never written). The log is append-only and merged by
 * union, so a line is never rewritten: a day and stage of an order is written once, and where more of it is found later (a turn that arrived after the day was written)
 * only the difference is appended as a further line, which every reader sums with the first. Returns what was appended.
 */
export function appendUsage(records: string, login: string, lines: readonly UsageLine[], before: string): UsageLine[] {
  const file = usageFile(records, login);
  const sums = new Map<string, UsageLine>();
  for (const one of readUsage(file)) {
    const held = sums.get(usageKey(one));
    sums.set(usageKey(one), held ? { ...held, agentHours: held.agentHours + one.agentHours, tokensIn: held.tokensIn + one.tokensIn, tokensOut: held.tokensOut + one.tokensOut, cost: held.cost + one.cost,
      unpricedTurns: (held.unpricedTurns ?? 0) + (one.unpricedTurns ?? 0), helperRuns: held.helperRuns + one.helperRuns } : { ...one, unpricedTurns: one.unpricedTurns ?? 0 });
  }
  const fresh: UsageLine[] = [];
  for (const one of lines) {
    if (one.day >= before) continue;
    const held = sums.get(usageKey(one));
    if (!held) { fresh.push(one); continue; }
    const more = { ...one, agentHours: round(one.agentHours - held.agentHours), tokensIn: one.tokensIn - held.tokensIn, tokensOut: one.tokensOut - held.tokensOut, cost: round(one.cost - held.cost, 4),
      unpricedTurns: one.unpricedTurns - held.unpricedTurns, helperRuns: Math.max(0, one.helperRuns - held.helperRuns) };
    if (more.agentHours > 0 || more.tokensIn > 0 || more.tokensOut > 0 || more.unpricedTurns > 0) fresh.push(more);
  }
  if (fresh.length === 0) return [];
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, fresh.map((one) => `${JSON.stringify(one)}\n`).join(""));
  registerUsagePart(records, login);
  return fresh;
}

/** The usage log's definition in the dataset's `definitions.json` and the login's part in its `files.jsonl`, so the provider and `data dataset check` see the lines. */
export function registerUsagePart(records: string, login: string): void {
  const definitions = join(dirname(records), "definitions.json");
  if (existsSync(definitions)) {
    const list = JSON.parse(readFileSync(definitions, "utf8")) as { code: string }[];
    if (!list.some((one) => one.code === "WORKSTREAMS_USAGE")) {
      list.push({ code: "WORKSTREAMS_USAGE", name: "Usage", description: "A person's day at a stage, rolled up from the machine's telemetry; one part for each login.", isActive: true, mtype: "CONTRACT",
        contract: "SPDSTWorkstreamsUsage", layout: "LOG", partitionBy: "login", item: { titleFieldCode: "day", descriptionFieldCode: null, factFieldCodes: [], mediaFieldCode: null, sortFieldCode: null }, fields: [] } as never);
      writeWhole(definitions, `${JSON.stringify(list, null, 2)}\n`);
    }
  }
  const index = join(records, USAGE_FOLDER, "files.jsonl");
  const held = existsSync(index) ? readFileSync(index, "utf8").split("\n").filter(Boolean) : [];
  const name = JSON.stringify(`${login}.jsonl`);
  if (!held.includes(name)) writeWhole(index, `${[...held, name].sort().join("\n")}\n`);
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
