// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § the plan's own check (RULE.DEVEX.WORKSPACE.316, .821, .827)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE PLAN'S OWN CHECK: how the open orders of a go run one after another and side by side. A fault refuses the start; a warning is said and stops nothing.
// Read from the records only: orders, their steps, patch entries, dependencies and the words a moved dependency was logged with.
//
//   called by: commands/workstream/go.ts (plan, write, start), commands/workstream/order.ts (add, after)

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type Order } from "./order-records.ts";
import { releasePlan, uncarried } from "./record-lifecycle.ts";
import { CORE_REPOS } from "./core-release.ts";
import { filesOf } from "./order-kinds.ts";
import { decisionName, folderOf, read } from "./workstream-records.ts";

export type PlanCheck = { faults: string[]; warnings: string[]; chain: string[]; lines: string[] };

/** How many open steps more than the middle order, and how many times it, make the order on the longest chain one to look at. */
const HEAVY_EXTRA = 4;
const HEAVY_TIMES = 2;

const openSteps = (order: Order): number => order.steps.filter((step) => step.status !== "DONE" && step.status !== "DROPPED").length;

/** Whether the words a dependency was moved with are in the order's log. */
function reasonLogged(records: string, order: Order, on: string): boolean {
  let text = "";
  try { text = readFileSync(join(records, folderOf("order"), order.id, "events.jsonl"), "utf8"); } catch { return false; }
  return text.split("\n").filter(Boolean).some((line) => {
    try { const event = JSON.parse(line); return event.what === "after" && Boolean(event.words) && (event.to ?? []).includes(on); } catch { return false; }
  });
}

/** The folder a file stands in, three levels deep: what the entries of one order are grouped by. */
const folderGroup = (file: string): string => file.split("/").slice(0, -1).slice(0, 3).join("/") || file.split("/")[0];

export function planFindings(records: string, workstream: string): PlanCheck {
  const faults: string[] = [], warnings: string[] = [], lines: string[] = [];
  const plan = releasePlan(records, workstream);
  if ("fault" in plan) return { faults: [plan.fault], warnings, chain: [], lines };
  // The orders of the plan, in wave order: an order stands after everything it waits on.
  const open = plan.waves.flatMap((wave) => wave.orders);
  const byId = new Map(open.map((one) => [one.id, one]));
  const reaches = (from: Order, to: string, seen = new Set<string>()): boolean =>
    from.dependsOn.some((dep) => dep === to || (byId.has(dep) && !seen.has(dep) && (seen.add(dep), reaches(byId.get(dep)!, to, seen))));

  // Every answered decision that needs work has an order, and every order a change that still stands: at the start of a go, not only at its close.
  for (const one of uncarried(records, workstream)) faults.push(`${decisionName(one)} is answered and no order carries it: \`order add\` or \`order step add --decision\`, or \`decision no-work\` with why`);
  for (const one of open) {
    const change = read<any>(records, "change", one.changeId);
    if (!change || change.isActive === false || change.status === "DROPPED") faults.push(`${one.id} stands on change ${one.changeId}, which is ${change ? "dropped" : "no record"}: \`order stop ${one.id}\` or point it at a change that stands`);
  }

  // Two orders that wait on neither and name one file.
  for (let i = 0; i < open.length; i += 1) {
    for (let j = i + 1; j < open.length; j += 1) {
      const a = open[i], b = open[j];
      if (reaches(a, b.id) || reaches(b, a.id)) continue;
      const theirs = new Set(filesOf(b.patch ?? []));
      const shared = filesOf(a.patch ?? []).filter((file) => theirs.has(file));
      if (shared.length) faults.push(`${a.id} and ${b.id} can run at the same time and both name ${shared.join(", ")}: \`order after ${b.id} --on ${a.id} --words <why>\`, or take the file out of one`);
    }
  }

  // The longest chain: what an order waits on, and the turn two orders of one wave take in one repository (rule 316).
  const before = new Map<string, string[]>(open.map((one) => [one.id, one.dependsOn.filter((dep) => byId.has(dep))]));
  for (const wave of plan.waves) {
    const turn = new Map<string, string>();
    for (const one of wave.orders) {
      if (!one.repo) continue;
      const last = turn.get(one.repo);
      if (last) before.get(one.id)!.push(last);
      turn.set(one.repo, one.id);
    }
  }
  const length = new Map<string, number>(), from = new Map<string, string | null>();
  for (const one of open) {
    const longest = before.get(one.id)!.reduce<string | null>((best, id) => (best === null || (length.get(id) ?? 0) > (length.get(best) ?? 0) ? id : best), null);
    from.set(one.id, longest);
    length.set(one.id, Math.max(1, openSteps(one)) + (longest ? length.get(longest)! : 0));
  }
  const chain: string[] = [];
  let at: string | null = open.reduce<string | null>((best, one) => (best === null || length.get(one.id)! > length.get(best)! ? one.id : best), null);
  while (at) { chain.unshift(at); at = from.get(at) ?? null; }
  if (chain.length) lines.push(`longest chain, by open steps (no record holds an estimate of time): ${chain.map((id) => `${id} (${openSteps(byId.get(id)!)})`).join(" → ")}. Put the most hands there.`);

  // One order on the chain far heavier than the rest.
  const sizes = open.map(openSteps).sort((a, b) => a - b);
  const middle = sizes.length ? sizes[Math.floor((sizes.length - 1) / 2)] : 0;
  for (const id of chain) {
    const one = byId.get(id)!;
    if (open.length < 2 || openSteps(one) < Math.max(middle * HEAVY_TIMES, middle + HEAVY_EXTRA)) continue;
    const groups = new Map<string, number>();
    for (const file of filesOf(one.patch ?? [])) groups.set(folderGroup(file), (groups.get(folderGroup(file)) ?? 0) + 1);
    const split = groups.size > 1
      ? `its files stand apart in ${[...groups].map(([name, count]) => `${name} (${count})`).join(", ")}: each group could be an order of its own`
      : "look for steps whose files the other steps do not name: each such set could be an order of its own";
    warnings.push(`${id} is on the longest chain with ${openSteps(one)} open steps, against ${middle} for the middle order; ${split}`);
  }

  // A wait with nothing behind it that a reader can see.
  for (const one of open) {
    for (const dep of one.dependsOn.filter((id) => byId.has(id))) {
      const other = byId.get(dep)!;
      if (one.changeId === other.changeId || (one.repo && one.repo === other.repo)) continue;
      if (filesOf(other.patch ?? []).some((file) => /contract/.test(file))) continue;
      if (CORE_REPOS.includes(other.repo) && !CORE_REPOS.includes(one.repo)) continue;
      if (reasonLogged(records, one, dep)) continue;
      warnings.push(`${one.id} waits for ${dep} though they share no change, repository or contract: why does it wait? Say it with \`order after ${one.id} --on ${one.dependsOn.join(",")} --words <why>\`, or drop the wait`);
    }
  }
  return { faults, warnings, chain, lines };
}

/** The findings as they are printed. */
export const findingLines = (check: PlanCheck): string[] =>
  [...check.lines, ...check.faults.map((one) => `FAULT · ${one}`), ...check.warnings.map((one) => `warning · ${one}`)];
