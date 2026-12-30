// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream change open <workstream> --words "…" --impact ADDITIVE|BREAKING --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]
//   spn-devex workstream change batch <workstream> <file> [--dry-run]    lines `words | impact | decision ids | deliverable ids | KPI codes`, the last two optional; every line opens one change
//   spn-devex workstream change fix <workstream> --deliverable <id> --words "…" --impact ADDITIVE|BREAKING [--found-in <release-id>] [--repo <repo>]
//
// A change (`WORKSTREAM_CHANGE`) is what answered decisions ask for, in the person's words, and says whether it is additive or breaking; an order carries it out, and
// every change is written through the dataset command. `change open` takes only ANSWERED decisions, and KPIs only among the workstream's Measures. `change fix` writes a fix change and its one order with the
// steps every committing order carries (commit-and-push's WRITE, REVIEW, TEST and LAND); a landed change is never reopened, so a fix is always a new change.

import { existsSync, readFileSync } from "node:fs";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { type Order, logEvent, ordersOf, writeOrder } from "../../lib/order-records.ts";
import { CHANGE_IMPACTS, all, datasetFault, listFrom, nextId, oneOf, read, save, writer } from "../../lib/workstream-records.ts";

export const describe = "a change a workstream's answered decisions ask for, and the fix change with its order, written to the workstreams dataset";

/** A change record as the contract holds it: the proof, the release and the pull requests come later, from `release approve` and `release ship`. */
export function changeRecord(id: string, workstream: string, over: { words: string; impact: string; decisionIds: string[]; deliverableIds: string[]; kpis: string[]; status: string; isFix?: boolean; foundIn?: string | null }) {
  return { id, isActive: true, workstreamId: workstream, words: over.words, status: over.status, impact: over.impact, decisionIds: over.decisionIds, deliverableIds: over.deliverableIds,
    isFix: over.isFix ?? false, foundIn: over.foundIn ?? null, releaseId: null, kpis: over.kpis, proof: null, pullRequests: [] };
}

/** A fault, or null: the dataset holds the workstream, each id names an ANSWERED decision, each deliverable exists, and each KPI is one of the workstream's Measures. */
export function changeFault(records: string, workstream: string, decisions: string[], deliverables: string[], kpis: string[]): string | null {
  const missing = datasetFault(records, workstream);
  if (missing) return missing;
  for (const id of decisions) {
    const one = read<any>(records, "decision", id);
    if (!one) return `finds no decision \`${id}\`.`;
    if (one.status !== "ANSWERED") return `${id} is ${one.status}; a change is opened only from an ANSWERED decision.`;
  }
  for (const id of deliverables) if (!read(records, "deliverable", id)) return `finds no deliverable \`${id}\`.`;
  const measured = all<any>(records, "measure").filter((one) => one.workstreamId === workstream && one.isActive !== false).map((one) => one.kpi);
  const outside = kpis.filter((kpi) => !measured.includes(kpi));
  if (outside.length) return `${outside.join(", ")} ${outside.length === 1 ? "is" : "are"} no Measure of ${workstream}; a change's KPIs are among its workstream's (\`overview write --kpis\`).`;
  return null;
}

const step = (kind: string, text: string) => ({ text, kind, status: "TODO", by: null, at: null, proof: null });

/** The steps every committing order carries: the work, its review, the tests and the landing (commit-and-push, helper-order). */
export const SEEDED_STEPS = [step("WRITE", "write the change on its branch"), step("REVIEW", "the change reviewer reads it whole; its findings are the proof"), step("TEST", "run the tier the change reaches"), step("LAND", "merge with the Change and Order trailers")];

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
  if (!deliverableId || !read(records, "deliverable", deliverableId)) throw new UsageFault("needs `--deliverable`, the id of the deliverable that does not meet its page.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: what the deliverable must do.");
  const impact = oneOf(words.value("impact"), CHANGE_IMPACTS, "`--impact`");
  const foundIn = words.value("found-in");
  if (foundIn && !read(records, "release", foundIn)) throw new UsageFault(`finds no release \`${foundIn}\`.`);
  const change = changeRecord(nextId(records, "change"), workstream, { words: words.value("words")!.trim(), impact, decisionIds: [], deliverableIds: [deliverableId], kpis: [], status: "RUNNING", isFix: true, foundIn });
  const orders = ordersOf(records, workstream).length;
  const order: Order = { id: `${workstream}-O${orders + 1}`, isActive: true, changeId: change.id, order: orders + 1, title: change.words as string, repo: words.value("repo") ?? "", runner: null, claimedUntil: null,
    status: "PLANNED", dependsOn: [], steps: SEEDED_STEPS.map((one) => ({ ...one })), ledger: [], brief: null, report: null };
  save(records, "change", change, login, "fix", { workstream, deliverable: deliverableId });
  writeOrder(records, order);
  logEvent(records, order.id, login, new Date().toISOString(), "created", { change: change.id });
  console.log(`ok · fix change ${change.id} · order ${order.id} · ${order.steps.length} steps`);
  return 0;
}

export const actions: Record<string, Action> = {
  open: { describe: "open a change from ANSWERED decisions, additive or breaking", usage: "<workstream> --words <text> --impact ADDITIVE|BREAKING --decision <id>[,<id>] [--deliverable <id>,…] [--kpis <code>,…]", run: open },
  batch: { describe: "open one change for each line of a file, in one write", usage: "<workstream> <file> [--dry-run]", run: batch },
  fix: { describe: "write a fix change for a deliverable that does not meet its page, with its order", usage: "<workstream> --deliverable <id> --words <text> --impact ADDITIVE|BREAKING [--found-in <release-id>] [--repo <repo>]", run: fix },
};
