// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A changed decision (RULE.DEVEX.WORKSPACE.459)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE ORDERS A DECISION REACHES: those with a step that carries it, and those that wait on them through `dependsOn`. They are held for that decision alone and
// resumed only when the plan's own check passes. Which decision an order is held for is read from its `events.jsonl`, since no record holds it.
//
//   called by: commands/workstream/decision.ts (reach, and each verb that replaces an answer), commands/workstream/go.ts (hold, resume),
//              commands/workstream/order.ts (claim, take)

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type Order, decisionOfStep, orderDir, writeOrder } from "./order-records.ts";
import { planFindings } from "./plan-check.ts";
import { replacedDecisions } from "./record-lifecycle.ts";
import { all, nameOfDecision, read } from "./workstream-records.ts";

export type Reached = { order: Order; why: string };

const workstreamOfOrder = (id: string): string => id.replace(/-O\d+$/, "");

/** A decision and every one it replaces, however far back: a step written before the change still names the old one. */
export function withReplaced(records: string, id: string): Set<string> {
  const found = new Set<string>([id]);
  for (const one of found) for (const old of read<any>(records, "decision", one)?.replacesIds ?? []) found.add(old);
  return found;
}

const orders = (records: string): Order[] => all<Order>(records, "order").filter((one) => one.isActive !== false);

/** The set of a decision: the orders that carry it, then what waits on them, nearest first. An order that carries it and also waits on another carrier is listed once, as a carrier. */
export function reachOf(records: string, id: string): Reached[] {
  const decisions = withReplaced(records, id);
  const every = orders(records).sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  const found = new Map<string, Reached>();
  for (const order of every) {
    const steps = order.steps.flatMap((step, at) => (decisions.has(decisionOfStep(step) ?? "") && step.status !== "DROPPED" ? [`${at + 1} (${step.status})`] : []));
    if (steps.length) found.set(order.id, { order, why: `carries it in step ${steps.join(", ")}` });
  }
  // The map grows while it is read, so each order added is asked in turn what waits on it.
  for (const [on, { why }] of found)
    for (const order of every)
      if (!found.has(order.id) && order.dependsOn.includes(on)) found.set(order.id, { order, why: `waits on ${on}, which ${why.startsWith("carries") ? "carries it" : why}` });
  return [...found.values()];
}

/**
 * The orders a decision may touch, one line each: their change rests on it, or on one it replaces, and no step names it, so the records cannot say. Each is for the agent to read;
 * none is held. A step dropped with its reason does name it, and a STOPPED order runs no more, so neither is listed.
 */
export function mayTouchLines(records: string, id: string): string[] {
  const decisions = withReplaced(records, id), reached = new Set(reachOf(records, id).map(({ order }) => order.id));
  return orders(records).flatMap((order) => {
    if (reached.has(order.id) || order.status === "STOPPED" || order.steps.some((step) => decisions.has(decisionOfStep(step) ?? ""))) return [];
    const on = ((read<any>(records, "change", order.changeId)?.decisionIds ?? []) as string[]).filter((one) => decisions.has(one));
    return on.length ? [`  ${order.id} · ${order.status} · may be touched: its change rests on ${on.map((one) => nameOfDecision(records, one)).join(", ")}, no step says how; read it`] : [];
  });
}

const NOTE: Record<string, string> = { LANDED: "landed, so it is not reopened: its part of the change needs a new order (`order add`)", STOPPED: "stopped, so there is nothing to hold" };

/** The set as it is printed, with the command that holds it. It holds nothing by itself. */
export function reachLines(records: string, id: string): string[] {
  const name = nameOfDecision(records, id), found = reachOf(records, id), may = mayTouchLines(records, id);
  if (!found.length) return [`${name} reaches no order: no step carries it`, ...may];
  const lines = [`${name} reaches ${found.length} order${found.length === 1 ? "" : "s"}; the others go on:`,
    ...found.map(({ order, why }) => `  ${order.id} · ${order.status} · ${why}${NOTE[order.status] ? ` · ${NOTE[order.status]}` : ""}`), ...may];
  const holdable = new Set(found.filter(({ order }) => order.status === "RUNNING" || order.status === "PLANNED").map(({ order }) => workstreamOfOrder(order.id)));
  for (const workstream of holdable) lines.push(`hold them: \`spn-devex workstream go hold ${workstream} --decision ${name}\``);
  return lines;
}

/** What a verb prints when it replaces decisions that were already answered: the set of each. Nothing for one never answered, since no step carries it. */
export const replacedLines = (records: string, ids: readonly string[]): string[] =>
  [...new Set(ids)].filter((id) => read<any>(records, "decision", id)?.status === "ANSWERED").flatMap((id) => reachLines(records, id));

/** The decisions a HELD order is held for, from its log: each `hold` for one adds it, and each `resume` for one ends it. */
export function heldFor(records: string, order: Order): string[] {
  if (order.status !== "HELD") return [];
  const held = new Set<string>();
  let text = "";
  try { text = readFileSync(join(orderDir(records, order.id), "events.jsonl"), "utf8"); } catch { return []; }
  for (const line of text.split("\n").filter(Boolean)) {
    let event: { what?: string; decision?: string };
    try { event = JSON.parse(line); } catch { continue; }
    if (!event.decision) continue;
    if (event.what === "hold") held.add(event.decision);
    if (event.what === "resume") held.delete(event.decision);
  }
  return [...held];
}

/** Holds the set of a decision in one workstream: each RUNNING or PLANNED order becomes HELD, and one already HELD is held for this decision too. `held` gives each as it stood before. */
export function holdFor(records: string, workstream: string, id: string, by: string, reason: string | null): { held: Order[]; elsewhere: string[] } {
  const held: Order[] = [], elsewhere: string[] = [], name = nameOfDecision(records, id);
  for (const { order } of reachOf(records, id)) {
    if (!["RUNNING", "PLANNED", "HELD"].includes(order.status) || heldFor(records, order).includes(id)) continue;
    if (workstreamOfOrder(order.id) !== workstream) { elsewhere.push(order.id); continue; }
    writeOrder(records, { ...order, status: "HELD" }, by, "hold", { reason: reason ? `${name}: ${reason}` : `${name} changed`, decision: id, from: "go" });
    held.push(order);
  }
  return { held, elsewhere };
}

export type HeldOrder = { order: Order; /** The holds a resume of the decision ends. */ ends: string[] };

/** The orders of a workstream held for a decision, or for one it replaces or is replaced by: the hold may name the old one and the resume the new. */
export function heldOrders(records: string, workstream: string, id: string): HeldOrder[] {
  const back = withReplaced(records, id);
  return orders(records).filter((one) => workstreamOfOrder(one.id) === workstream).flatMap((order) => {
    const ends = heldFor(records, order).filter((one) => back.has(one) || withReplaced(records, one).has(id));
    return ends.length ? [{ order, ends }] : [];
  });
}

/** Why the held orders may not run yet: each fault of the plan's own check, and each open step that still carries a decision another replaced. */
export function resumeFaults(records: string, workstream: string, held: readonly HeldOrder[]): string[] {
  const replaced = replacedDecisions(records);
  const old = held.flatMap(({ order }) => order.steps.flatMap((step, at) => {
    const on = decisionOfStep(step);
    return step.status === "TODO" && on !== null && replaced.has(on)
      ? [`step ${at + 1} of ${order.id} still carries ${nameOfDecision(records, on)}, which another decision replaces: \`order step drop ${order.id} ${at + 1} --reason <why>\`, then add the new line`] : [];
  }));
  return [...planFindings(records, workstream).faults, ...old];
}

/** Ends the holds for a decision. An order with a runner runs again, one never started is PLANNED, and one another decision still holds stays HELD. */
export function resumeFor(records: string, held: readonly HeldOrder[], by: string): { id: string; status: string; still: string[] }[] {
  return held.map(({ order, ends }) => {
    const still = heldFor(records, order).filter((one) => !ends.includes(one));
    const status = still.length ? "HELD" : order.runner === null ? "PLANNED" : "RUNNING";
    for (const decision of ends) writeOrder(records, { ...order, status }, by, "resume", { decision, from: "go" });
    return { id: order.id, status, still };
  });
}

/** A fault for an order held for a decision, which only `go resume --decision` runs again, since that reads the plan's check first; null for any other. */
export function decisionHoldFault(records: string, order: Order): string | null {
  const names = heldFor(records, order).map((id) => nameOfDecision(records, id));
  return names.length ? `${order.id} is held for ${names.join(", ")}: \`workstream go resume ${workstreamOfOrder(order.id)} --decision ${names[0]}\` checks the plan and ends the hold.` : null;
}
