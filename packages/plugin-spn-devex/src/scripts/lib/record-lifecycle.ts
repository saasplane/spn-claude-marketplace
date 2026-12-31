// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The commands
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// What `go`, `close` and `handover` read of a DOMAINS workstream: its orders, changes, decisions and releases, one file each of the `spn-workstreams` dataset
// (F4.18, F4.16), and the one write a change takes from its orders, `moveChange`. The functions take the dataset's `records` folder.

import { type Catalogue, codeFaults } from "./kpis.ts";
import { all, decisionName, nameOfDecision, read, save } from "./workstream-records.ts";
import { type Order, briefFault, briefText, decisionOfStep, ordersOf, readOrder, writeOrder } from "./order-records.ts";
import { domainBriefRows, rowsOfFiles } from "./domain-table.ts";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { kindsIn } from "./file-kinds.ts";
import { briefRows, filesOf } from "./order-kinds.ts";
import { eventWorkspace } from "./payload.ts";
import { OWED_MARK } from "./handover-form.ts";
import { workstreamBuilds } from "./local-builds.ts";
import { processAlive, serverRecords } from "./window.ts";
import { setOf } from "./worktree-owner.ts";

export type Wave = { tier: string; orders: Order[] };

/** The order the domains build in, which is not the order their pages read in: Product's contracts, then Apps, Infra, Surface and Analytics. */
const BUILD_ORDER = ["PRODUCT", "APPS", "INFRA", "SURFACE", "ANALYTICS"] as const;

/** The domain an order builds for: the domain of the first page one of its change's deliverables sits on; none for an order whose change names no deliverable. */
export function domainOfOrder(records: string, order: Order): string | null {
  const change = read<any>(records, "change", order.changeId);
  for (const deliverableId of change?.deliverableIds ?? []) {
    const deliverable = read<any>(records, "deliverable", deliverableId);
    const page = deliverable ? read<any>(records, "page", deliverable.pageId) : null;
    if (page?.domain) return page.domain as string;
  }
  return null;
}

/**
 * The release plan of a workstream: its orders not yet LANDED or STOPPED, in dependency order. Product contracts first, then Apps (server before web, as the orders say
 * they depend on each other), Infra, Surface, Analytics. Orders in one wave depend on nothing in the same or a later wave and run in parallel. An order that names no domain
 * stands with Apps. A dependency cycle, or a dependency on an order that is not in the workstream, is a fault.
 */
export function releasePlan(records: string, workstream: string): { waves: Wave[] } | { fault: string } {
  const orders = ordersOf(records, workstream).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null && one.isActive !== false);
  const open = orders.filter((one) => one.status !== "LANDED" && one.status !== "STOPPED");
  const ids = new Set(orders.map((one) => one.id));
  // An order may wait on another workstream's order: the plan takes it as given, and the claim holds until it has landed.
  const outside = open.flatMap((one) => one.dependsOn.filter((dep) => !ids.has(dep)).map((dep) => ({ one, dep })));
  for (const { one, dep } of outside) if (readOrder(records, dep) === null) return { fault: `${one.id} depends on ${dep}, which is no order.` };
  const tierOf = (one: Order): string => domainOfOrder(records, one) ?? "APPS";
  const done = new Set([...orders.filter((one) => one.status === "LANDED").map((one) => one.id), ...outside.map((each) => each.dep)]);
  const waves: Wave[] = [];
  let left = [...open];
  while (left.length) {
    const ready = left.filter((one) => one.dependsOn.every((dep) => done.has(dep)));
    if (!ready.length) return { fault: `${left.map((one) => one.id).join(", ")} wait on each other.` };
    // The earliest tier among the ready orders goes first; its orders form one wave.
    const first = Math.min(...ready.map((one) => BUILD_ORDER.indexOf(tierOf(one) as never)));
    const wave = ready.filter((one) => BUILD_ORDER.indexOf(tierOf(one) as never) === first);
    waves.push({ tier: BUILD_ORDER[first], orders: wave });
    for (const one of wave) done.add(one.id);
    left = left.filter((one) => !wave.includes(one));
  }
  return { waves };
}

/** How the orders of one wave run: side by side across repositories, and in turn where two name one repository (RULE.DEVEX.WORKSPACE.316). */
function sideBySide(orders: readonly Order[]): string {
  if (orders.length < 2) return "";
  const byRepo = new Map<string, string[]>();
  for (const one of orders) byRepo.set(one.repo || one.id, [...(byRepo.get(one.repo || one.id) ?? []), one.id]);
  const turns = [...byRepo].filter(([, ids]) => ids.length > 1).map(([repo, ids]) => `${ids.join(" then ")} take turns in ${repo}`);
  return [byRepo.size > 1 ? " · in parallel" : "", ...turns.map((each) => ` · ${each}`)].join("");
}

/** One line for each wave, and the lines the release then needs: one full run for each repository, each change's proof, one approval and one pull request each. */
export function planLines(waves: readonly Wave[]): string[] {
  const out = waves.map((wave, i) => `wave ${i + 1} · ${wave.tier} · ${wave.orders.map((one) => `${one.id} (${one.repo || "no repository"})`).join(", ")}${sideBySide(wave.orders)}`);
  const repos = [...new Set(waves.flatMap((wave) => wave.orders.map((one) => one.repo).filter(Boolean)))];
  if (repos.length) out.push(`then one full run for each repository (${repos.join(", ")}), each change's proof, one approval, one pull request each, the tags, the ship`);
  return out;
}

/** The decisions another live one replaces: each keeps its own answer and owes nothing. */
export const replacedDecisions = (records: string): Set<string> =>
  new Set((all(records, "decision") as any[]).filter((one) => one.isActive !== false).flatMap((one) => one.replacesIds ?? []));

/** How many standing directions of one workstream of records are printed; the rest are counted and the command that lists them named. */
export const STANDING_PRINTED = 10;

/**
 * THE STANDING DIRECTIONS OF A WORKSTREAM OF RECORDS: each ANSWERED decision that says it needs no work (`decision no-work`), newest first, one line each with its number, the
 * developer's answer in their words and the reason. One another decision replaces is left out. No new record holds them. [] where the workstream has none.
 */
export function standingLines(records: string, workstream: string): string[] {
  const replaced = replacedDecisions(records);
  const held = (all(records, "decision") as any[])
    .filter((one) => one.workstreamId === workstream && one.isActive !== false && one.status === "ANSWERED" && one.noWork && !replaced.has(one.id))
    .sort((a, b) => String(b.decidedAt ?? "").localeCompare(String(a.decidedAt ?? "")) || Number(b.id) - Number(a.id));
  const flat = (words: unknown, width: number): string => { const text = String(words ?? "").replace(/\s+/g, " ").trim(); return text.length > width ? `${text.slice(0, width - 1)}…` : text; };
  const lines = held.slice(0, STANDING_PRINTED).map((one) => `  - ${decisionName(one)} "${flat(one.answer ?? one.words, 180)}" — ${flat(one.noWork, 120)}`);
  if (held.length > STANDING_PRINTED) lines.push(`  and ${held.length - STANDING_PRINTED} more: \`spn-devex workstream decision list ${workstream} --state answered\``);
  return lines;
}

/**
 * The ANSWERED decisions of a workstream that nothing carries: no change rests on them, or a change does and none of its orders holds a step of them once it has orders.
 * One that needs no work says why on its own record (`decision no-work`) and is not listed,
 * nor is one another decision replaces, since the one that replaces it owes the work, nor one whose changes were all dropped.
 */
export function uncarried(records: string, workstream: string): any[] {
  const changes = (all(records, "change") as any[]).filter((one) => one.workstreamId === workstream && one.isActive !== false);
  const orders = ordersOf(records, workstream).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null && one.isActive !== false);
  const replaced = replacedDecisions(records);
  return (all(records, "decision") as any[]).filter((one) => {
    if (one.workstreamId !== workstream || one.isActive === false || one.status !== "ANSWERED" || one.noWork || replaced.has(one.id)) return false;
    const resting = changes.filter((change) => (change.decisionIds ?? []).includes(one.id));
    if (!resting.length) return true;
    if (resting.some((change) => change.status === "LANDED" || change.status === "SHIPPED") || resting.every((change) => change.status === "DROPPED")) return false;
    const held = orders.filter((order) => resting.some((change) => change.id === order.changeId));
    return !held.some((order) => order.steps.some((step) => decisionOfStep(step) === one.id));
  });
}

/**
 * A CHANGE'S KPIS ARE ALTERED AFTER IT OPENED ONLY WITH THE DEVELOPER'S WORDS (RULE.DEVEX.WORKSPACE.624). The event that opened it holds what it expected to move,
 * a later `kpis` event with words moves that, and a record that holds anything else was altered with none. A change with no such event is not judged.
 */
function alteredKpis(records: string, workstream: string): string[] {
  return all<any>(records, "change").filter((one) => one.workstreamId === workstream && one.isActive !== false && one.status !== "DROPPED" && one.status !== "ASKED").flatMap((one) => {
    let events: any[] = [];
    try { events = readFileSync(join(records, "workstreams-change", String(one.id), "events.jsonl"), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line)); } catch { return []; }
    let held: string[] | null = null;
    for (const line of events) if (Array.isArray(line.kpis) && (held === null || (typeof line.words === "string" && line.words.trim()))) held = line.kpis;
    const now: string[] = one.kpiIds ?? [];
    if (held === null || [...held].sort().join() === [...now].sort().join()) return [];
    return [`change ${one.id}'s KPIs were altered after it opened with no words from you: \`change state set ${one.id} PLANNED --kpis <code,…> --words "…"\``];
  });
}

/** What stops a close, one line each: an OPEN decision, a change not shipped or LANDED and in no SHIPPED release, an order neither landed nor stopped, an ANSWERED decision no step carries, a workstream whose Overview names no measure and no reason for none, a change's KPI no Measure holds, and a Measure's code the catalogue no longer has, where the workspace gives a catalogue. */
export function closeFaults(records: string, workstream: string, catalogue: Catalogue | null = null): string[] {
  const faults: string[] = [];
  const decisions = all<any>(records, "decision").filter((one) => one.workstreamId === workstream && one.isActive !== false);
  for (const one of decisions) {
    if (one.status === "OPEN") faults.push(`${decisionName(one)} is still OPEN`);
  }
  const releases = all<any>(records, "release").filter((one) => one.workstreamId === workstream);
  for (const one of all<any>(records, "change").filter((c) => c.workstreamId === workstream && c.isActive !== false)) {
    if (["ASKED", "PLANNED", "RUNNING"].includes(one.status)) faults.push(`change ${one.id} is still ${one.status}`);
    else if (one.status === "LANDED") faults.push(`${one.id} has LANDED and no SHIPPED release carries it`);
    else if (one.status === "SHIPPED" && !releases.some((r) => r.status === "SHIPPED" && r.id === one.releaseId)) faults.push(`${one.id} is SHIPPED in no SHIPPED release`);
  }
  for (const one of ordersOf(records, workstream).map((id) => readOrder(records, id)))
    if (one !== null && one.isActive !== false && one.status !== "LANDED" && one.status !== "STOPPED") faults.push(`order ${one.id} is still ${one.status}`);
  for (const one of uncarried(records, workstream)) faults.push(`${decisionName(one)} is ANSWERED and no step carries it: add it with \`order step add\`, or record why it needs no work with \`decision no-work\``);
  const overview = read<any>(records, "overview", workstream);
  const measures = all<any>(records, "measure").filter((one) => one.workstreamId === workstream && one.isActive !== false);
  if (overview === null) faults.push("it has no Overview: `workstream overview write` says its goal, its done when and the KPIs it moves, or why none");
  else if (!overview.noKpi && !measures.length) faults.push("its Overview names no measure and no reason for none");
  // WHAT THE WORK WAS FOR (RULE.DEVEX.WORKSPACE.624): a change moves only what a Measure of its workstream holds, and every Measure is a code the catalogue still has.
  const measured = new Set(measures.map((one) => one.kpiId));
  for (const one of all<any>(records, "change").filter((c) => c.workstreamId === workstream && c.isActive !== false && c.status !== "DROPPED"))
    for (const kpi of (one.kpiIds ?? []).filter((code: string) => !measured.has(code))) faults.push(`change ${one.id}'s KPI ${kpi} is no Measure of this workstream: \`overview write --kpis\``);
  if (catalogue) faults.push(...codeFaults([...measured], catalogue));
  faults.push(...alteredKpis(records, workstream));
  return faults;
}

/** What the machine says that no record holds: the commit each checkout stands at with the local builds it uses, and the servers that run. */
export type HandoverGround = { pins: string[]; live: string[] };

/** The pins and the servers of a workstream: read from its worktree set, else from the checkouts its open orders name, then from the machine's server records. */
export function handoverGround(root: string, records: string, workstream: string): HandoverGround {
  const git = (cwd: string, ...args: string[]): string | null => { try { return execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trimEnd(); } catch { return null; } };
  const set = setOf(root, workstream, read<any>(records, "workstream", workstream)?.subject ?? null);
  const inSet = set !== null && existsSync(set);
  const orders = ordersOf(records, workstream).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null && one.status !== "LANDED" && one.status !== "STOPPED");
  const names = inSet ? readdirSync(set).filter((name) => existsSync(join(set, name, ".git"))).sort() : [...new Set(orders.map((one) => one.repo).filter(Boolean))].sort();
  const pins = names.flatMap((name) => {
    const at = join(inSet ? set : root, name);
    const head = existsSync(join(at, ".git")) ? git(at, "rev-parse", "--short", "HEAD") : null;
    if (head === null) return [];
    const changed = (git(at, "status", "--porcelain") ?? "").split("\n").filter(Boolean).length;
    return [`${name} ${head}${changed ? ` (${changed} file${changed > 1 ? "s" : ""} not committed)` : ""}`];
  });
  if (inSet) for (const one of workstreamBuilds(root, basename(set)).builds ?? []) if (one.pinnedBy.length) pins.push(`${one.name} ${one.version} local build`);
  const live = serverRecords().filter((one) => one.checkout && resolve(one.checkout).startsWith(resolve(root)) && processAlive(one.pid))
    .map((one) => `${one.code ?? basename(one.checkout ?? "")}${one.port ? ` on :${one.port}` : ""} (pid ${one.pid})`);
  return { pins, live };
}

/**
 * A handover written from the records, no transcript read, in the lines `lib/handover-form.ts` names: the open orders in the turn they run, the open decisions and the
 * answered ones in no step, the orders running with their runners, the decisions since `since` (a day, or the start), the standing directions, the pins, the servers up, and
 * the two lines only the agent can say. Where `continue:` or `do not touch:` is not given, the line says so, and the Stop hook sends the block back.
 */
export function handoverText(records: string, workstream: string, since: string | null, said: { continue?: string; doNotTouch?: string }, ground: HandoverGround = { pins: [], live: [] }): string {
  const flat = (words: unknown): string => { const text = String(words ?? "").replace(/\s+/g, " ").trim(); return text.length > 180 ? `${text.slice(0, 179)}…` : text; };
  const orders = ordersOf(records, workstream).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null);
  const running = orders.filter((one) => one.status === "RUNNING" || one.status === "HELD");
  const decisions = all<any>(records, "decision").filter((one) => one.workstreamId === workstream && one.status !== "OPEN" && one.decidedAt && (since === null || String(one.decidedAt).slice(0, 10) >= since));
  const todo = (one: Order): string => { const n = one.steps.findIndex((step) => step.status === "TODO"); return n < 0 ? "every step done" : `at step ${n + 1} of ${one.steps.length} (${one.steps[n].kind})`; };
  const plan = releasePlan(records, workstream);
  const turn = "waves" in plan ? plan.waves.flatMap((wave) => wave.orders.map((one) => one.id)) : [];
  const landed = new Set(orders.filter((one) => one.status === "LANDED").map((one) => one.id));
  const waits = (one: Order): string => { const left = one.dependsOn.filter((id) => !landed.has(id)); return left.length ? `, after ${left.join(" and ")}` : ""; };
  const still = orders.filter((one) => one.status === "PLANNED" || one.status === "RUNNING" || one.status === "HELD");
  // The turn the plan gives; an order the plan could not place keeps its own place at the end.
  if (turn.length) still.sort((a, b) => (turn.indexOf(a.id) + 1 || Infinity) - (turn.indexOf(b.id) + 1 || Infinity) || 0);
  const asked = all<any>(records, "decision").filter((one) => one.workstreamId === workstream && one.isActive !== false && one.status === "OPEN");
  const left = uncarried(records, workstream);
  const standing = standingLines(records, workstream);
  const subject = read<any>(records, "workstream", workstream)?.subject;
  return [
    `handover · ${workstream}${subject ? ` ${subject}` : ""}`,
    `open orders: ${still.length ? still.map((one) => `${one.id} ${one.status} ${flat(one.title)} (${todo(one)}${waits(one)})`).join("; ") : "none"}${"fault" in plan ? ` · no turn: ${plan.fault}` : ""}`,
    `open decisions: ${asked.length ? asked.map((one) => `${decisionName(one)} ${flat(one.title || one.words)}`).join("; ") : "none"}`,
    `decided, and in no step: ${left.length ? left.map((one) => `${decisionName(one)} ${flat(one.title || one.words)}`).join("; ") : "none"}`,
    `running: ${running.length ? running.map((one) => `${one.id} ${one.status}${one.runner ? ` by ${one.runner}` : ""} ${todo(one)}`).join("; ") : "no order"}`,
    `decisions since ${since ?? "the start"}: ${decisions.length ? decisions.map((one) => `${decisionName(one)} ${one.status} ${flat(one.answer ?? one.words)}`).join("; ") : "none"}`,
    standing.length ? ["Standing directions:", ...standing].join("\n") : "Standing directions: none",
    `pins: ${ground.pins.length ? ground.pins.join("; ") : "none read"}`,
    `live now: ${ground.live.length ? ground.live.join("; ") : "nothing running"}`,
    `continue: ${said.continue ? said.continue.replace(/\s+/g, " ").trim() : `${OWED_MARK} \`--continue "…"\`)`}`,
    `do not touch: ${said.doNotTouch ? said.doNotTouch.replace(/\s+/g, " ").trim() : `${OWED_MARK} \`--do-not-touch "…"\`, or \`nothing\`)`}`,
  ].join("\n");
}

/** Whether the workstream is a record of the dataset (a DOMAINS workstream), so `go` reads orders and releases rather than an arc's sheet. */
export const isRecordWorkstream = (records: string, workstream: string): boolean => all<any>(records, "workstream").some((one) => one.id === workstream);

/**
 * A fault, or null: the go may start, where the plan has an order to run. The order of the work is build, proof, then the release: a change's orders run and land, its
 * proof is written, and the owner then approves the release that carries it, so a go waits for no release.
 */
export function startFault(records: string, workstream: string): string | null {
  const plan = releasePlan(records, workstream);
  if ("fault" in plan) return plan.fault;
  return plan.waves.length ? null : "no order is waiting: `workstream order add <change-id>` makes one.";
}

/** Writes an order's brief from its steps and patch entries, a text of its record, through the dataset command. */
export function writeBrief(records: string, order: Order, opts: { model: string; limits: string }, by: string, detail: Record<string, unknown> = {}): void {
  const folder = mkdtempSync(join(tmpdir(), "spn-brief-"));
  try {
    const files = filesOf(order.patch ?? []);
    writeFileSync(join(folder, "brief.md"), briefText(order, { ...opts, nameOf: (id: string) => nameOfDecision(records, id), rows: [...domainBriefRows(rowsOfFiles(files)), ...briefRows(files, kindsIn(eventWorkspace(process.cwd())))] }));
    writeOrder(records, order, by, "brief", { model: opts.model, ...detail }, { brief: join(folder, "brief.md") });
  } finally { rmSync(folder, { recursive: true, force: true }); }
}

/** The briefs a go writes: one `brief.md` for each open order that has none, with the model and limits given. Returns the ids written, or a fault. */
export function writeBriefs(records: string, workstream: string, opts: { model: string; limits: string }, by: string): { written: string[] } | { fault: string } {
  const plan = releasePlan(records, workstream);
  if ("fault" in plan) return plan;
  const written: string[] = [];
  for (const order of plan.waves.flatMap((wave) => wave.orders).filter((one) => !one.brief)) {
    const fault = briefFault(order, opts);
    if (fault) return { fault: `${order.id}: ${fault}` };
    writeBrief(records, order, opts, by, { from: "go write" });
    written.push(order.id);
  }
  return { written };
}

/**
 * Where a change stands once `order` is written (RULE.DEVEX.WORKSPACE.811): RUNNING from the first of its orders claimed, and LANDED when every order that was not stopped
 * has landed, so never while a step of one is open. A landed or shipped change is not moved. Null where it stays as it is.
 */
export function changeStatusAfter(change: { id: string; status: string }, orders: readonly Order[], order: Order): "RUNNING" | "LANDED" | null {
  if (change.status === "LANDED" || change.status === "SHIPPED") return null;
  const own = [...orders.filter((one) => one.id !== order.id), order].filter((one) => one.changeId === change.id && one.isActive !== false && one.status !== "STOPPED");
  if (own.length && own.every((one) => one.status === "LANDED")) return "LANDED";
  return change.status !== "RUNNING" && own.some((one) => one.status === "RUNNING" || one.status === "LANDED") ? "RUNNING" : null;
}

/** Writes the status an order's write gives its change, through the dataset command, before the order itself, so a refusal leaves both as they were. Returns it, or null. */
export function moveChange(records: string, order: Order, by: string): "RUNNING" | "LANDED" | null {
  const change = read<any>(records, "change", order.changeId);
  if (change === null) return null;
  const orders = ordersOf(records, change.workstreamId).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null);
  const status = changeStatusAfter(change, orders, order);
  if (status !== null) save(records, "change", { ...change, status }, by, status === "LANDED" ? "landed" : "running", { order: order.id });
  return status;
}

/** A go of a workstream of records that is under way: an open workstream with an order RUNNING under a claim that still holds, or HELD by it. */
export type RecordGo = { workstream: string; running: string[]; held: string[]; ready: string[] };

export function recordGos(records: string, now: Date = new Date()): RecordGo[] {
  return (all(records, "workstream") as any[]).filter((ws) => ws.status === "OPEN" && ws.isActive !== false).flatMap((ws) => {
    const orders = ordersOf(records, ws.id).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null && one.isActive !== false);
    const running = orders.filter((one) => one.status === "RUNNING" && one.claimedUntil !== null && Date.parse(one.claimedUntil) > now.getTime()).map((one) => one.id);
    const held = orders.filter((one) => one.status === "HELD").map((one) => one.id);
    if (!running.length && !held.length) return [];
    const landed = new Set(orders.filter((one) => one.status === "LANDED").map((one) => one.id));
    const ready = orders.filter((one) => one.status === "PLANNED" && one.dependsOn.every((dep) => landed.has(dep))).map((one) => one.id);
    return [{ workstream: ws.id as string, running, held, ready }];
  });
}

/** Moves every order of the workstream that stands at `from` to `to` (hold: RUNNING to HELD; resume: HELD to RUNNING), each with its event line; `only` leaves out the ones it is false for. Returns the ids moved. */
export function moveOrders(records: string, workstream: string, from: "RUNNING" | "HELD", to: "RUNNING" | "HELD", by: string, reason: string | null, only: (order: Order) => boolean = () => true): string[] {
  const moved: string[] = [];
  for (const id of ordersOf(records, workstream)) {
    const order = readOrder(records, id);
    if (order === null || order.status !== from || !only(order)) continue;
    // An order held before anyone claimed it goes back to PLANNED.
    writeOrder(records, { ...order, status: to === "RUNNING" && order.runner === null ? "PLANNED" : to }, by, to === "HELD" ? "hold" : "resume", { reason, from: "go" });
    moved.push(id);
  }
  return moved;
}
