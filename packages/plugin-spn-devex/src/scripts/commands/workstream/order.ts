// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream order claim|take|hold|stop <order-id> …
//   spn-devex workstream order entry add <order-id> --kind PLANNED|WRITTEN|TRANSFORM|GENERATE --form-reason "…" …
//   spn-devex workstream order step done|drop <order-id> <n> --proof "…"
//   spn-devex workstream order usage <workstream> [--order <order-id>]
//
// The only writer of an order's claim, steps, patch entries and review, and of the `usage.jsonl` of an order and of its workstream. Records are the files of
// the `saasplane-workstreams` dataset in the devex repository; each write appends a line of `by` and `at` to the order's `events.jsonl`.

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { type Action, UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { readLines } from "../../lib/cost.ts";
import { currentPerson } from "../../lib/person.ts";
import { readFileSync } from "node:fs";
import { workspaceOf } from "../../lib/workstream.ts";
import {
  type Entry, type Order, addEntry, appendUsage, claim, claimantFault, ensureUnion, logEvent, orderDir, ordersOf, readOrder, recordsOf, stepDone, stepDrop, take, usageLines, writeOrder,
} from "../../lib/order-records.ts";

const readJsonSafe = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };

export const describe = "an order's claim, steps, patch entries and usage, written to the workstreams dataset";

const where = (): { root: string; records: string; login: string } => {
  const root = workspaceOf();
  if (!root) throw new UsageFault("runs inside a workspace.");
  const records = recordsOf(root);
  if (!records) throw new UsageFault("finds no `saasplane-workstreams` dataset in the devex repository beside the workspace.");
  const login = currentPerson(root);
  if (!login) throw new UsageFault("needs a login: set `git config user.email` and the workspace's `usage.recordPerson`.");
  return { root, records, login };
};

const orderNamed = (records: string, id: string | undefined): Order => {
  if (!id) throw new UsageFault("needs an order id, as `<workstream>-O<n>`.");
  const order = readOrder(records, id);
  if (!order) throw new UsageFault(`finds no order \`${id}\` in the dataset.`);
  return order;
};

const saved = (records: string, order: Order, by: string, what: string, detail: Record<string, unknown> = {}): void => {
  writeOrder(records, order);
  logEvent(records, order.id, by, new Date().toISOString(), what, detail);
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

function claimRun(args: string[]): number {
  const words = readWords(args);
  const { records, login } = where();
  const order = must(claim(orderNamed(records, words.paths[0]), login, new Date())).order;
  saved(records, order, login, "claim");
  console.log(`ok · ${order.id} is ${login}'s until ${order.claimedUntil}`);
  return 0;
}

function takeRun(args: string[]): number {
  const words = readWords(args, { reason: VALUE });
  const { records, login } = where();
  const before = orderNamed(records, words.paths[0]);
  const order = must(take(before, login, new Date(), words.value("reason") ?? "")).order;
  saved(records, order, login, "take", { from: before.runner, reason: words.value("reason") });
  console.log(`ok · ${order.id} moved from ${before.runner ?? "no one"} to ${login} until ${order.claimedUntil}`);
  return 0;
}

const stop = (status: "HELD" | "STOPPED") => (args: string[]): number => {
  const words = readWords(args, { reason: VALUE });
  const { records, login } = where();
  const before = orderNamed(records, words.paths[0]);
  if (!words.value("reason")) throw new UsageFault("needs a `--reason`.");
  claimedBy(before, login);
  if (before.status === "LANDED" || before.status === "STOPPED") throw new UsageFault(`${before.id} is ${before.status}.`);
  const order = { ...before, status: status as string, claimedUntil: status === "STOPPED" ? null : before.claimedUntil };
  saved(records, order, login, status === "HELD" ? "hold" : "stop", { reason: words.value("reason") });
  console.log(`ok · ${order.id} is ${status}`);
  return 0;
};

function entryRun(args: string[]): number {
  const words = readWords(args, { kind: VALUE, "form-reason": VALUE, repo: VALUE, path: VALUE, operation: VALUE, reason: VALUE, part: VALUE, branch: VALUE, base: VALUE, head: VALUE,
    script: VALUE, input: VALUE, scope: VALUE, "dry-run-report": VALUE, command: VALUE });
  if (words.paths[0] !== "add") throw new UsageFault("takes `add <order-id>`.");
  const { records, login } = where();
  const order = orderNamed(records, words.paths[1]);
  const entry: Entry = { kind: (words.value("kind") ?? "").toUpperCase(), formReason: words.value("form-reason") ?? "" };
  const put = (key: keyof Entry, option: string): void => { const v = words.value(option); if (v !== null) (entry as Record<string, unknown>)[key] = key === "operation" ? v.toUpperCase() : v; };
  put("repo", "repo"); put("path", "path"); put("operation", "operation"); put("reason", "reason"); put("partId", "part"); put("branch", "branch"); put("baseCommit", "base"); put("headCommit", "head");
  put("script", "script"); put("scope", "scope"); put("dryRunReport", "dry-run-report"); put("command", "command");
  if (words.given("input")) entry.inputs = words.values("input");
  claimedBy(order, login);
  if (entry.kind === "TRANSFORM") {
    const missing = [["script", entry.script], ["dry-run report", entry.dryRunReport]].filter(([, name]) => !name || !existsSync(join(orderDir(records, order.id), "patch", name))).map(([what, name]) => `${what} \`${name ?? ""}\``);
    if (missing.length) throw new UsageFault(`the TRANSFORM entry's ${missing.join(" and ")} must exist in the order's \`patch/\` folder (${join(orderDir(records, order.id), "patch")}).`);
  }
  const next = must(addEntry(order, entry)).order;
  saved(records, next, login, "entry add", { kind: entry.kind, path: entry.path ?? entry.script ?? entry.command ?? null });
  console.log(`ok · ${order.id} patch entry ${(next.patch ?? []).length} · ${entry.kind}`);
  return 0;
}

function stepRun(args: string[]): number {
  const words = readWords(args, { proof: VALUE, reason: VALUE, lens: VALUE, result: VALUE, branch: VALUE, base: VALUE, head: VALUE, merge: VALUE, commit: VALUE });
  const [verb, id, number] = words.paths;
  if (verb !== "done" && verb !== "drop") throw new UsageFault("takes `done <order-id> <n>` or `drop <order-id> <n>`.");
  const n = Number(number);
  if (!Number.isInteger(n) || n < 1) throw new UsageFault("needs the step's number, counted from 1.");
  const { root, records, login } = where();
  const order = orderNamed(records, id);
  claimedBy(order, login);
  const at = new Date().toISOString();
  let message: string | undefined;
  if (verb === "done" && words.value("merge")) {
    const roots = [join(root, order.repo), join(root, ".worktrees", id.replace(/-O\d+$/, ""), order.repo)];
    for (const dir of roots) {
      try { message = execFileSync("git", ["-C", dir, "log", "-1", "--format=%B", words.value("merge") as string], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); break; } catch { /* not this checkout */ }
    }
  }
  const result = verb === "drop"
    ? stepDrop(order, n, words.value("reason") ?? "", login, at)
    : stepDone(order, n, { message, proof: words.value("proof") ?? "", by: login, at, lens: words.value("lens") ?? undefined, result: words.value("result") ?? undefined,
        branch: words.value("branch") ?? undefined, base: words.value("base") ?? undefined, head: words.value("head") ?? undefined, merge: words.value("merge") ?? undefined,
        commits: words.values("commit").map((one) => { const [repo, commit] = one.split("="); return { repo, commit }; }) });
  const next = must(result).order;
  saved(records, next, login, `step ${verb}`, { step: n });
  console.log(`ok · ${order.id} step ${n} ${verb === "done" ? "DONE" : "DROPPED"}${next.status === "LANDED" ? " · the order is LANDED" : ""}`);
  return 0;
}

const dayIn = (zone: string | null) => (at: string): string => {
  const when = new Date(at);
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: zone ?? "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).format(when); }
  catch { return when.toISOString().slice(0, 10); }
};

/** Appends this machine's finished days to the order folders' and the workstream's `usage.jsonl`: turns tagged with an order id by their part go to that order, the rest of the workstream's to the workstream's own (stage Ideate). */
function usageRun(args: string[]): number {
  const words = readWords(args, { order: VALUE });
  const { root, records, login } = where();
  const ws = words.paths[0];
  if (!ws) throw new UsageFault("needs a workstream, as its dataset id.");
  const state = readJsonSafe(join(root, ".spndevex", "state.json"));
  const dayOf = dayIn(state?.developer?.timezone ?? null);
  const today = dayOf(new Date().toISOString());
  const ids = ordersOf(records, ws);
  const only = words.value("order");
  if (only && !ids.includes(only)) throw new UsageFault(`finds no order \`${only}\` of ${ws}.`);
  const own = readLines(root).filter((one) => one.workstream !== null && (one.workstream === ws || ws.endsWith(`-${one.workstream}`) || ws.startsWith(`${one.workstream}-`)));
  const out: string[] = [];
  ensureUnion(records);
  // One part of the usage log for this login (`workstreams-usage/<login>.jsonl`): a line says whose it is by `workstream` and `order`. A finished day is written once; a turn that arrives
  // after its day was written is appended as the difference, so a day can still grow. Today is never written.
  const lines = [];
  for (const id of ids) {
    if (only && id !== only) continue;
    lines.push(...usageLines(own.filter((one) => one.part === id), login, "BUILD", dayOf, ws, id));
  }
  if (!only) lines.push(...usageLines(own.filter((one) => !one.part || !ids.includes(one.part)), login, "IDEATE", dayOf, ws, null));
  const fresh = appendUsage(records, login, lines, today);
  for (const one of fresh) out.push(`${one.order ?? ws} ${one.day} ${one.stage}`);
  for (const id of new Set(fresh.map((one) => one.order).filter((one): one is string => one !== null))) logEvent(records, id, login, new Date().toISOString(), "usage", { lines: fresh.filter((one) => one.order === id).length });
  console.log(`ok · usage appended for ${login}: ${out.length ? `${out.length} line(s), ${out.slice(0, 4).join(", ")}${out.length > 4 ? ", …" : ""}` : "no finished day to add"}`);
  return 0;
}

export const actions: Record<string, Action> = {
  claim: { describe: "claim an order for three days", usage: "<order-id>", run: claimRun },
  take: { describe: "take an order another holds, with the reason", usage: "<order-id> --reason <why>", run: takeRun },
  hold: { describe: "hold an order while an ask changes what it builds", usage: "<order-id> --reason <why>", run: stop("HELD") },
  stop: { describe: "stop an order cut short", usage: "<order-id> --reason <why>", run: stop("STOPPED") },
  entry: { describe: "add a patch entry (PLANNED, WRITTEN, TRANSFORM or GENERATE) with the line on why it took that form", usage: "add <order-id> --kind <kind> --form-reason <why> [--repo --path --operation --reason --part --branch --base --head --script --input --scope --dry-run-report --command]", run: entryRun },
  step: { describe: "mark a step done with its proof (REVIEW records the review, LAND the merge commit), or drop it with its reason", usage: "done|drop <order-id> <n> --proof <text> | --reason <text> [--lens --result --branch --base --head --merge --commit <repo>=<sha>]", run: stepRun },
  usage: { describe: "append this machine's finished days to the orders' and the workstream's usage.jsonl", usage: "<workstream> [--order <order-id>]", run: usageRun },
};
