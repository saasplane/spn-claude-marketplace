// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Workstream todo list (RULE.DEVEX.WORKSPACE.813, RULE.DEVEX.WORKSPACE.814)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE TODO LIST OF A WORKSTREAM, READ FROM ITS RECORDS and never kept beside them: its orders in the order they run, each with its steps, what each waits on, and
// every answered decision that nothing carries yet. `workstream todo` prints it whole, the session start prints it short (a compaction starts a session again), a claim
// reads what an order waits on, and the reply check reads what the turn decided and left out.

import { type Order, ordersOf, readOrder } from "./order-records.ts";
import { CORE_REPOS, notInstalled } from "./core-release.ts";
import { releasePlan, uncarried } from "./record-lifecycle.ts";
import { all, decisionName } from "./workstream-records.ts";

const CLOSED = new Set(["LANDED", "STOPPED"]);

/** Why an order it depends on still holds it: not LANDED, or, where a core repository's order holds one outside the core, a release not installed yet (RULE.DEVEX.WORKSPACE.821). */
const holding = (records: string, order: Partial<Pick<Order, "repo">>, id: string): string | null => {
  const dep = readOrder(records, id);
  if (dep?.status !== "LANDED") return dep?.status ?? "no record";
  if (!CORE_REPOS.includes(dep.repo) || order.repo === undefined || CORE_REPOS.includes(order.repo)) return null;
  const why = notInstalled(records, dep);
  return why === null ? null : `LANDED, its release not installed: ${why}`;
};

/** The orders an order still waits on: each of its `dependsOn` that holds it. A STOPPED one never lands, so it holds the order until `order after` moves it. */
export function waitsOn(records: string, order: Pick<Order, "dependsOn"> & Partial<Pick<Order, "repo">>): string[] {
  return order.dependsOn.filter((id) => holding(records, order, id) !== null);
}

/** What refuses the start of an order whose turn has not come, or null. */
export function waitFault(records: string, order: Pick<Order, "id" | "dependsOn"> & Partial<Pick<Order, "repo">>): string | null {
  const open = waitsOn(records, order);
  if (!open.length) return null;
  return `${order.id} waits on ${open.map((id) => `${id} (${holding(records, order, id)})`).join(", ")}. Finish that first; once a core release is installed, a new window takes the order. ` +
    `Where the person moved it, change the order with \`order after ${order.id} --on <order-id>,…|none --words "<their words>"\`.`;
}

const live = (one: any): boolean => one.isActive !== false;

export { uncarried };

export type Todo = { done: Order[]; open: Order[]; uncarried: any[]; fault: string | null };

/** The list: the orders landed or stopped, the open ones in the order they run, and the decisions nothing carries. A plan with a fault keeps its orders by number and says the fault. */
export function todoOf(records: string, workstream: string): Todo {
  const orders = ordersOf(records, workstream).map((id) => readOrder(records, id)).filter((one): one is Order => one !== null && one.isActive !== false);
  const plan = releasePlan(records, workstream);
  return {
    done: orders.filter((one) => CLOSED.has(one.status)),
    open: "waves" in plan ? plan.waves.flatMap((wave) => wave.orders) : orders.filter((one) => !CLOSED.has(one.status)),
    uncarried: uncarried(records, workstream),
    fault: "fault" in plan ? plan.fault : null,
  };
}

const MARK: Record<string, string> = { DONE: "x", DROPPED: "-" };

/** An order's standing in words: done, running, held, waiting on another, or next. */
const standing = (records: string, order: Order): string => {
  if (order.status === "LANDED") return "done";
  if (order.status === "STOPPED" || order.status === "HELD") return order.status.toLowerCase();
  const open = waitsOn(records, order);
  if (open.length) return `waits on ${open.join(", ")}`;
  return order.status === "RUNNING" ? `running · ${order.runner ?? "no one"}` : "next";
};

const decisionLine = (one: any): string => `- [ ] ${decisionName(one)} · ${one.title || one.words}`;

/** The whole list as lines: each order with every step, then the decisions nothing carries. */
export function todoLines(records: string, workstream: string): string[] {
  const { done, open, uncarried: left, fault } = todoOf(records, workstream);
  const lines = [`${workstream} · ${done.length} of ${done.length + open.length} order(s) done`];
  if (fault) lines.push(`fault: ${fault}`);
  for (const order of [...done, ...open]) {
    lines.push(`- [${order.status === "LANDED" ? "x" : order.status === "STOPPED" ? "-" : " "}] ${order.id} · ${order.title} · ${standing(records, order)}`);
    if (!CLOSED.has(order.status)) order.steps.forEach((step, at) => lines.push(`  - [${MARK[step.status] ?? " "}] ${at + 1}. ${step.text}`));
  }
  if (left.length) lines.push("decided, and in no step yet:", ...left.map(decisionLine));
  return lines;
}

/** How many open orders and uncarried decisions the session start names for each workstream; the rest are a count. */
export const TODO_NAMED = 5;

/** The short list the session start prints for each OPEN workstream: what is done as a count, the next orders with their first open step, and what was decided and is in no step. */
export function todoStartLines(records: string, named: number = TODO_NAMED): string[] {
  const out: string[] = [];
  for (const one of (all(records, "workstream") as any[]).filter((ws) => ws.status === "OPEN" && live(ws))) {
    const { done, open, uncarried: left, fault } = todoOf(records, one.id);
    out.push(`**Todo, ${one.id} ${one.name ?? ""}** · ${done.length} of ${done.length + open.length} done. Read it whole before a status, a "ready" or a next step: \`spn-devex workstream todo ${one.id}\`.`);
    if (fault) out.push(`- fault: ${fault}`);
    for (const order of open.slice(0, named)) {
      const step = order.steps.findIndex((each) => each.status === "TODO");
      out.push(`- [ ] ${order.id} · ${order.title} · ${standing(records, order)}${step >= 0 ? ` · step ${step + 1}: ${order.steps[step].text}` : ""}`);
    }
    if (open.length > named) out.push(`- and ${open.length - named} more`);
    if (left.length) out.push(`- decided, and in no step yet: ${left.slice(0, named).map((each) => `${decisionName(each)} (${each.title || each.words})`).join(", ")}${left.length > named ? ` and ${left.length - named} more` : ""}`);
    out.push("");
  }
  return out;
}

/**
 * WHAT THE TURN DECIDED STANDS IN THE LIST (RULE.DEVEX.WORKSPACE.814): each decision of an OPEN workstream answered since the turn began that nothing carries. The reply is
 * sent back once for it, to open the change and add its step, or to say in one line why it needs no work.
 */
export function checkDecidedInTodo(records: string, since: number | undefined): { check: string; message: string }[] {
  if (since === undefined) return [];
  const open = (all(records, "workstream") as any[]).filter((ws) => ws.status === "OPEN" && live(ws));
  const left = open.flatMap((ws) => uncarried(records, ws.id)).filter((one) => one.decidedAt && new Date(one.decidedAt).getTime() >= since);
  if (!left.length) return [];
  return [{ check: "decided-in-todo", message: `This turn decided ${left.map((one) => `${decisionName(one)} (${one.title || one.words})`).join(", ")}, and no step carries it. ` +
    "Open its change with `change open`, add its line with `order step add`, and show the changed lines of the list; or record why it needs no work with `decision no-work` (RULE.DEVEX.WORKSPACE.814)." }];
}
