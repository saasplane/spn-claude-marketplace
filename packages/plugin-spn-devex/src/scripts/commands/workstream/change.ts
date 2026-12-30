// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream change open <workstream> --words "…" --impact ADDITIVE|BREAKING --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]
//   spn-devex workstream change add <workstream> --words "…" --impact ADDITIVE|BREAKING [--deliverable <id>,…]      an ask, before its decisions are answered
//   spn-devex workstream change state set <change-id> PLANNED --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]
//   spn-devex workstream change batch <workstream> <file> [--dry-run]    lines `words | impact | decision ids | deliverable ids | KPI codes`, the last two optional; every line opens one change
//   spn-devex workstream change fix <workstream> --deliverable <id> --words "…" --impact ADDITIVE|BREAKING [--found-in <release-id>] [--repo <repo>]
//
// A change (`WORKSTREAMS_CHANGE`) is what answered decisions ask for, in the person's words, and says whether it is additive or breaking; an order carries it out, and
// every change is written through the dataset command. `change open` takes only ANSWERED decisions, and KPIs only among the workstream's Measures. `change fix` writes a fix change and its one order with the
// steps every committing order carries (commit-and-push's WRITE, REVIEW, TEST and LAND); a landed change is never reopened, so a fix is always a new change. The orders of
// any other change are made by `order add`.

import { existsSync, readFileSync } from "node:fs";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { newOrder, writeOrder } from "../../lib/order-records.ts";
import { CHANGE_IMPACTS, all, datasetFault, listFrom, nextId, oneOf, outsideFault, read, save, writer } from "../../lib/workstream-records.ts";
import { nextOrder } from "./order.ts";

export const describe = "a change a workstream's answered decisions ask for, and the fix change with its order, written to the workstreams dataset";

/** A change record as the contract holds it: the proof, the release and the pull requests come later, from `release approve` and `release ship`. */
export function changeRecord(id: string, workstream: string, over: { words: string; impact: string; decisionIds: string[]; deliverableIds: string[]; kpis: string[]; status: string; isFix?: boolean; foundIn?: string | null }) {
  return { id, isActive: true, workstreamId: workstream, words: over.words, status: over.status, impact: over.impact, decisionIds: over.decisionIds, deliverableIds: over.deliverableIds,
    isFix: over.isFix ?? false, foundIn: over.foundIn ?? null, releaseId: null, kpis: over.kpis, proof: null, pullRequests: [] };
}

/** A fault, or null: the dataset holds the workstream, each id names an ANSWERED decision of it, each deliverable is on a page of it, and each KPI is one of the workstream's Measures. */
export function changeFault(records: string, workstream: string, decisions: string[], deliverables: string[], kpis: string[]): string | null {
  const missing = datasetFault(records, workstream);
  if (missing) return missing;
  const outside = outsideFault(records, workstream, "decision", decisions) ?? outsideFault(records, workstream, "deliverable", deliverables);
  if (outside) return outside;
  for (const id of decisions) {
    const one = read<any>(records, "decision", id);
    if (one.status !== "ANSWERED") return `${id} is ${one.status}; a change is opened only from an ANSWERED decision.`;
  }
  const measured = all<any>(records, "measure").filter((one) => one.workstreamId === workstream && one.isActive !== false).map((one) => one.kpi);
  const unmeasured = kpis.filter((kpi) => !measured.includes(kpi));
  if (unmeasured.length) return `${unmeasured.join(", ")} ${unmeasured.length === 1 ? "is" : "are"} no Measure of ${workstream}; a change's KPIs are among its workstream's (\`overview write --kpis\`).`;
  return null;
}

function open(args: string[]): number {
  const words = readWords(args, { words: VALUE, decision: VALUE, deliverable: VALUE, kpis: VALUE, impact: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: what the change asks for.");
  const { records, login } = writer();
  const ids = listFrom(words.value("decision"));
  if (!ids.length) throw new UsageFault("needs `--decision`: a change is opened from answered decisions.");
  const impact = oneOf(words.value("impact"), CHANGE_IMPACTS, "`--impact`");
  const deliverables = listFrom(words.value("deliverable")), kpis = listFrom(words.value("kpis"));
  const fault = changeFault(records, workstream, ids, deliverables, kpis);
  if (fault) throw new UsageFault(fault);
  const change = changeRecord(nextId(records, "change"), workstream, { words: words.value("words")!.trim(), impact, decisionIds: ids, deliverableIds: deliverables, kpis, status: "PLANNED" });
  save(records, "change", change, login, "open", { workstream });
  console.log(`ok · change ${change.id} · PLANNED · ${impact} · ${ids.length} decision(s)`);
  return 0;
}

/** `change add`: the person's ask in their words, ASKED, before the decisions it rests on are answered; `state set` then plans it. */
function add(args: string[]): number {
  const words = readWords(args, { words: VALUE, deliverable: VALUE, impact: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: the ask, in the person's words.");
  const { records, login } = writer();
  const impact = oneOf(words.value("impact"), CHANGE_IMPACTS, "`--impact`"), deliverables = listFrom(words.value("deliverable"));
  const fault = changeFault(records, workstream, [], deliverables, []);
  if (fault) throw new UsageFault(fault);
  const change = changeRecord(nextId(records, "change"), workstream, { words: words.value("words")!.trim(), impact, decisionIds: [], deliverableIds: deliverables, kpis: [], status: "ASKED" });
  save(records, "change", change, login, "add", { workstream });
  console.log(`ok · change ${change.id} · ASKED · ${impact}`);
  return 0;
}

/** `change state set <id> PLANNED`: an ask whose decisions are answered is planned on them. Every later state follows its orders and its release. */
function stateSet(args: string[]): number {
  const words = readWords(args, { decision: VALUE, deliverable: VALUE, kpis: VALUE });
  const [id, to] = words.paths;
  const { records, login } = writer();
  const change = read<any>(records, "change", id ?? "");
  if (!change) throw new UsageFault("needs the id of a change of the dataset.");
  if (to?.toUpperCase() !== "PLANNED") throw new UsageFault("moves an ask to PLANNED; its orders move it to RUNNING and LANDED, and its release to SHIPPED.");
  if (change.status !== "ASKED") throw new UsageFault(`change ${change.id} is ${change.status}, no longer an ask.`);
  const decisionIds = listFrom(words.value("decision"));
  if (!decisionIds.length) throw new UsageFault("needs `--decision`: a change is planned on answered decisions.");
  const deliverableIds = words.given("deliverable") ? listFrom(words.value("deliverable")) : change.deliverableIds, kpis = listFrom(words.value("kpis"));
  const fault = changeFault(records, change.workstreamId, decisionIds, deliverableIds, kpis);
  if (fault) throw new UsageFault(fault);
  save(records, "change", { ...change, status: "PLANNED", decisionIds, deliverableIds, kpis }, login, "planned");
  console.log(`ok · change ${change.id} · PLANNED · ${decisionIds.length} decision(s)`);
  return 0;
}

/** One line of a batch: `words | impact | decisions | deliverables | kpis`, or a fault naming the line. */
function batchLines(text: string): { words: string; impact: string; decisions: string[]; deliverables: string[]; kpis: string[] }[] | { fault: string } {
  const out: { words: string; impact: string; decisions: string[]; deliverables: string[]; kpis: string[] }[] = [];
  for (const [i, raw] of text.split("\n").entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [words, impact = "", decisions = "", deliverables = "", kpis = ""] = line.split("|").map((one) => one.trim());
    if (!words || !(CHANGE_IMPACTS as readonly string[]).includes(impact.toUpperCase()) || !listFrom(decisions).length)
      return { fault: `line ${i + 1}: needs \`words | ADDITIVE or BREAKING | decision ids\`, and the decisions ANSWERED.` };
    out.push({ words, impact: impact.toUpperCase(), decisions: listFrom(decisions), deliverables: listFrom(deliverables), kpis: listFrom(kpis) });
  }
  return out.length ? out : { fault: "the batch holds no line." };
}

function batch(args: string[]): number {
  const words = readWords(args, { "dry-run": FLAG });
  const [workstream, file] = words.paths;
  if (!workstream || !file || !existsSync(file)) throw new UsageFault("needs a workstream and a batch file: `change batch <workstream> <file>`.");
  const { records, login } = writer();
  const lines = batchLines(readFileSync(file, "utf8"));
  if ("fault" in lines) throw new UsageFault(lines.fault);
  // Every line is read before any is written: one bad line writes nothing.
  for (const [i, one] of lines.entries()) {
    const fault = changeFault(records, workstream, one.decisions, one.deliverables, one.kpis);
    if (fault) throw new UsageFault(`line ${i + 1}: ${fault}`);
  }
  if (words.given("dry-run")) { console.log(`dry run · ${lines.length} change(s) would open`); return 0; }
  const made: string[] = [];
  for (const one of lines) {
    const change = changeRecord(nextId(records, "change"), workstream, { words: one.words, impact: one.impact, decisionIds: one.decisions, deliverableIds: one.deliverables, kpis: one.kpis, status: "PLANNED" });
    save(records, "change", change, login, "open in batch", { workstream });
    made.push(change.id);
  }
  console.log(`ok · ${made.length} change(s) · ${made.join(", ")}`);
  return 0;
}

function fix(args: string[]): number {
  const words = readWords(args, { deliverable: VALUE, words: VALUE, "found-in": VALUE, repo: VALUE, impact: VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records, login } = writer();
  const missing = datasetFault(records, workstream);
  if (missing) throw new UsageFault(missing);
  const deliverableId = words.value("deliverable");
  if (!deliverableId) throw new UsageFault("needs `--deliverable`, the id of the deliverable that does not meet its page.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: what the deliverable must do.");
  const impact = oneOf(words.value("impact"), CHANGE_IMPACTS, "`--impact`");
  const foundIn = words.value("found-in");
  const outside = outsideFault(records, workstream, "deliverable", [deliverableId]) ?? outsideFault(records, workstream, "release", foundIn ? [foundIn] : []);
  if (outside) throw new UsageFault(outside);
  const change = changeRecord(nextId(records, "change"), workstream, { words: words.value("words")!.trim(), impact, decisionIds: [], deliverableIds: [deliverableId], kpis: [], status: "RUNNING", isFix: true, foundIn });
  const order = newOrder(workstream, change.id, nextOrder(records, workstream), { title: change.words, repo: words.value("repo") ?? "" });
  save(records, "change", change, login, "fix", { workstream, deliverable: deliverableId });
  writeOrder(records, order, login, "created", { change: change.id });
  console.log(`ok · fix change ${change.id} · order ${order.id} · ${order.steps.length} steps`);
  return 0;
}

export const actions: Record<string, Action> = {
  open: { describe: "open a change from ANSWERED decisions, additive or breaking", usage: "<workstream> --words <text> --impact ADDITIVE|BREAKING --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]", run: open },
  add: { describe: "write an ask in the person's words, before its decisions are answered (ASKED)", usage: "<workstream> --words <text> --impact ADDITIVE|BREAKING [--deliverable <id>,…]", run: add },
  "state set": { describe: "plan an ask on its ANSWERED decisions", usage: "<change-id> PLANNED --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]", run: stateSet },
  batch: { describe: "open one change for each line of a file, in one write", usage: "<workstream> <file> [--dry-run]", run: batch },
  fix: { describe: "write a fix change for a deliverable that does not meet its page, with its order", usage: "<workstream> --deliverable <id> --words <text> --impact ADDITIVE|BREAKING [--found-in <release-id>] [--repo <repo>]", run: fix },
};
