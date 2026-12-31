// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Workstream todo list (RULE.DEVEX.WORKSPACE.822, .823, RULE.DEVEX.WORKSPACE.544)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// WHAT A REPLY SAYS OF A WORKSTREAM OF RECORDS, checked against its records. Three checks, each sent back once by the stop event:
// - a turn that ends on a promise while a step of a running order waits, with no decision open;
// - a "ready" or "done" said of a workstream or an order while a step is open, or with a dropped step it does not name with its reason;
// - more than three open decisions put to the reader.
// Each reads what the reply names in the new format's own words; a reply that says the whole of the work is ready is read against the window's own workstreams.
// All three run in every workspace with a workstreams dataset.
//
//   called by: events/stop.ts

import { type Order, claimHolds, ordersOf, readOrder } from "./order-records.ts";
import { all } from "./workstream-records.ts";
import { waitsOn } from "./todo-list.ts";

type Warning = { check: string; message: string };

export const MOST_OPEN = 3;

const unfenced = (reply: string): string => reply.replace(/```[\s\S]*?```/g, "");
const DONE_SAID = /\b(?:ready|done|finished|complete|completed)\b/i;
/** Words that say the whole of the work, naming no order or workstream. */
const WHOLE_SAID = /\b(?:everything|all of (?:it|this|that)|(?:it|this)(?:'s| is) all|all (?:is |of the work is )?(?:ready|done|finished|complete)|the (?:whole )?(?:work|workstream))\b/i;
const NOT_SAID = /\b(?:not|never|no|until|before|once|when|if|should|must|will|would|needs?|waits?|awaiting)\b|n't\b/i;

const ordersIn = (records: string, workstream: string): Order[] =>
  ordersOf(records, workstream).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null && one.isActive !== false);
const openWorkstreams = (records: string): any[] => (all(records, "workstream") as any[]).filter((one) => one.status === "OPEN" && one.isActive !== false);
const openDecisions = (records: string): any[] => (all(records, "decision") as any[]).filter((one) => one.status === "OPEN" && one.isActive !== false);

/**
 * Whether an order of an open workstream is under way (RULE.DEVEX.WORKSPACE.189): RUNNING under a claim that still holds. A workstream of records has no folder for a
 * window to hold, so the order is read by its runner; another person's order is not this person's work, and where no person is known every runner counts.
 */
export function orderRuns(records: string, login: string | null, now: Date = new Date()): boolean {
  return openWorkstreams(records).some((ws) => ordersIn(records, ws.id).some((order) => order.status === "RUNNING" && claimHolds(order, now) && (login === null || order.runner === login)));
}

/** A turn does not stop on a promise while a step of an order this person runs waits and no decision is open. */
export function checkOrdersLeftReady(records: string, login: string, promises: boolean): Warning[] {
  if (!promises) return [];
  const asked = new Set(openDecisions(records).map((one) => one.workstreamId));
  const ready = openWorkstreams(records).filter((ws) => !asked.has(ws.id)).flatMap((ws) => ordersIn(records, ws.id))
    .filter((order) => order.status === "RUNNING" && order.runner === login && !waitsOn(records, order).length)
    .flatMap((order) => { const at = order.steps.findIndex((step) => step.status === "TODO"); return at < 0 ? [] : [`${order.id} step ${at + 1}: ${order.steps[at].text}`]; });
  if (!ready.length) return [];
  return [{ check: "orders-left-ready", message: `This reply ends on a promise while a step waits and no decision is open: ${ready.join("; ")}. Do it now, or say what stops it (RULE.DEVEX.WORKSPACE.823).` }];
}

/** "Ready" or "done" of a workstream or an order names its open steps, and every dropped step with its reason. */
export function checkReadyNamesSteps(records: string, reply: string, mine: ReadonlySet<string> = new Set()): Warning[] {
  const text = unfenced(reply);
  const named = new Set<string>();
  for (const sentence of text.split(/(?<=[.!?])\s+|\n+/)) {
    if (!DONE_SAID.test(sentence) || NOT_SAID.test(sentence)) continue;
    // "ALL OF IT IS READY" NAMES NO NUMBER, so it is read against the workstreams this window is bound to.
    if (!/\b\d+-O\d+\b|\bworkstream\s+\d+\b/i.test(sentence) && WHOLE_SAID.test(sentence))
      for (const ws of openWorkstreams(records).filter((one) => mine.has(String(one.id)))) for (const order of ordersIn(records, ws.id)) named.add(order.id);
    for (const one of sentence.matchAll(/\b(\d+-O\d+)\b/g)) named.add(one[1]);
    for (const one of sentence.matchAll(/\bworkstream\s+(\d+)\b/gi)) for (const order of ordersIn(records, one[1])) named.add(order.id);
  }
  const lower = text.toLowerCase();
  const orders = [...named].map((id) => readOrder(records, id)).filter((one): one is Order => one !== null && one.status !== "STOPPED");
  const open = orders.flatMap((order) => order.steps.flatMap((step, at) => (step.status === "TODO" ? [`${order.id} step ${at + 1}: ${step.text}`] : [])));
  const dropped = orders.flatMap((order) => order.steps.flatMap((step, at) =>
    (step.status === "DROPPED" && !lower.includes(String(step.proof ?? "").toLowerCase().slice(0, 40)) ? [`${order.id} step ${at + 1}: ${step.text}, dropped because ${step.proof}`] : [])));
  const out: Warning[] = [];
  if (open.length) out.push({ check: "ready-open-steps", message: `This reply says ready or done while these steps are open: ${open.join("; ")}. Finish them, drop one with its reason, or say they are open (RULE.DEVEX.WORKSPACE.823).` });
  if (dropped.length) out.push({ check: "ready-dropped-steps", message: `A step that was dropped is named in the ready reply with its reason: ${dropped.join("; ")} (RULE.DEVEX.WORKSPACE.823).` });
  return out;
}

/** A reply puts at most three open decisions to its reader; the rest are held. */
export function checkOpenDecisionsPut(records: string, reply: string): Warning[] {
  const open = new Set(openDecisions(records).map((one) => String(one.id)));
  const put = [...new Set([...unfenced(reply).matchAll(/\b([QS])(\d+)\b/g)].filter((one) => open.has(one[2])).map((one) => `${one[1]}${one[2]}`))];
  if (put.length <= MOST_OPEN) return [];
  return [{ check: "open-decisions", message: `This reply puts ${put.length} open decisions to its reader; at most ${MOST_OPEN} go at once. Keep ${put.slice(0, MOST_OPEN).join(", ")} and hold ${put.slice(MOST_OPEN).join(", ")} for later (RULE.DEVEX.WORKSPACE.544).` }];
}
